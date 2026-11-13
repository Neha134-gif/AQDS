import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { inspectionService } from "../services/api";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileImage,
  ImagePlus,
  Info,
  RotateCcw,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";

export default function NewInspection() {
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [storedFileName, setStoredFileName] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isInspecting, setIsInspecting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState("");

  // =========================================================
  // LOAD SAVED IMAGE AFTER PAGE REFRESH
  // =========================================================

  useEffect(() => {
    try {
      const savedImage = localStorage.getItem("aqds_pcb_image");
      const savedFileName = localStorage.getItem("aqds_pcb_filename");

      if (savedImage) {
        setPreviewUrl(savedImage);
      }

      if (savedFileName) {
        setStoredFileName(savedFileName);
      }
    } catch (err) {
      console.error("Unable to restore saved inspection:", err);
    }
  }, []);

  // =========================================================
  // VALIDATE FILE
  // =========================================================

  const validateFile = (file) => {
    if (!file) {
      return "Please select a PCB image.";
    }

    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
    ];

    if (!allowedTypes.includes(file.type)) {
      return "Only JPG, JPEG and PNG images are supported.";
    }

    // 10 MB limit
    const maxSize = 10 * 1024 * 1024;

    if (file.size > maxSize) {
      return "Image size must be less than 10 MB.";
    }

    return "";
  };

  // =========================================================
  // HANDLE FILE
  // =========================================================

  const handleFile = (file) => {
    if (!file) return;

    setError("");

    const validationError = validateFile(file);

    if (validationError) {
      setError(validationError);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      return;
    }

    setIsSaving(true);

    const reader = new FileReader();

    reader.onload = () => {
      const imageData = reader.result;

      try {
        // Save image as Base64 so it survives refresh
        localStorage.setItem("aqds_pcb_image", imageData);
        localStorage.setItem("aqds_pcb_filename", file.name);

        // Update UI
        setSelectedFile(file);
        setPreviewUrl(imageData);
        setStoredFileName(file.name);

        setIsSaving(false);
      } catch (err) {
        console.error("Storage error:", err);

        setError(
          "This image could not be saved in browser storage. Try a smaller image."
        );

        setIsSaving(false);
      }
    };

    reader.onerror = () => {
      setError("Unable to read this image. Please try another file.");
      setIsSaving(false);
    };

    reader.readAsDataURL(file);
  };

  // =========================================================
  // FILE INPUT
  // =========================================================

  const handleInputChange = (e) => {
    const file = e.target.files?.[0];

    if (file) {
      handleFile(file);
    }
  };

  // =========================================================
  // DRAG & DROP
  // =========================================================

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();

    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();

    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();

    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];

    if (file) {
      handleFile(file);
    }
  };

  // =========================================================
  // REMOVE IMAGE
  // =========================================================

  const removeImage = () => {
    try {
      localStorage.removeItem("aqds_pcb_image");
      localStorage.removeItem("aqds_pcb_filename");
    } catch (err) {
      console.error("Unable to clear saved image:", err);
    }

    setSelectedFile(null);
    setPreviewUrl(null);
    setStoredFileName("");
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // =========================================================
  // RUN INSPECTION
  // =========================================================

  const handleRunInspection = async () => {
    const imageUrl = previewUrl || localStorage.getItem("aqds_pcb_image");
    const fileName = selectedFile?.name || storedFileName || "PCB_Board.jpg";

    if (!imageUrl && !selectedFile) {
      setError("Please upload a PCB image before starting inspection.");
      return;
    }

    setIsInspecting(true);
    setError("");
    setUploadProgress(10);

    try {
      let fileToUpload = selectedFile;
      if (!fileToUpload && imageUrl && imageUrl.startsWith("data:")) {
        try {
          const arr = imageUrl.split(",");
          const mime = arr[0].match(/:(.*?);/)[1];
          const bstr = atob(arr[1]);
          let n = bstr.length;
          const u8arr = new Uint8Array(n);
          while (n--) {
            u8arr[n] = bstr.charCodeAt(n);
          }
          fileToUpload = new File([u8arr], fileName || "PCB_Board.jpg", { type: mime });
        } catch (e) {
          console.warn("Could not reconstruct File from base64:", e);
        }
      }

      if (!fileToUpload) {
        setError("Please choose or drag-and-drop a PCB image file.");
        setIsInspecting(false);
        return;
      }

      const result = await inspectionService.uploadInspection(fileToUpload, (pct) => {
        setUploadProgress(Math.max(10, Math.min(95, pct)));
      });

      setUploadProgress(100);

      navigate("/inspection/result", {
        state: {
          inspection: result,
          inspectionId: result.inspectionId || result.id,
          imageUrl: result.imageUrl?.startsWith("http")
            ? result.imageUrl
            : (result.imageUrl?.startsWith("/uploads") ? `http://localhost:5000${result.imageUrl}` : imageUrl),
          fileName: result.fileName || fileName,
          findings: result.findings || [],
          cascadeResult: result.cascadeResult,
          status: result.status,
          verdict: result.verdict,
          modelVersion: result.modelVersion,
          latencyMs: result.latencyMs,
        },
      });
    } catch (err) {
      console.error("Inspection error:", err);
      setError(err.response?.data?.message || err.message || "Failed to complete inspection. Please try again.");
    } finally {
      setIsInspecting(false);
    }
  };

  // =========================================================
  // CURRENT FILE NAME
  // =========================================================

  const currentFileName =
    selectedFile?.name ||
    storedFileName ||
    "PCB_Board.jpg";

  // =========================================================
  // FILE SIZE TEXT
  // =========================================================

  const fileSizeText = selectedFile
    ? `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB`
    : "Saved in browser storage";

  return (
    <div className="min-h-screen bg-[#FAFAFC] text-[#1F2340]">

      {/* =====================================================
          TOP NAVBAR
      ===================================================== */}

      <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E9E6F0] bg-[#FAFAFC]/95 px-5 backdrop-blur-md sm:px-8">

        {/* LEFT */}

        <div className="flex items-center gap-4">

          <Link
            to="/dashboard"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E4E0EA] bg-white text-[#777482] transition-all hover:border-[#D4CBEA] hover:text-[#6C4FD2]"
          >
            <ArrowLeft size={18} />
          </Link>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#9995A4]">
              Workspace
            </p>

            <h1 className="text-lg font-extrabold text-[#1F2340]">
              New Inspection
            </h1>
          </div>

        </div>


        {/* RIGHT */}

        <Link
          to="/dashboard"
          className="hidden items-center gap-2 text-xs font-semibold text-[#777482] transition-colors hover:text-[#6C4FD2] sm:flex"
        >
          <span>Back to Dashboard</span>
          <ArrowRight size={15} />
        </Link>

      </header>


      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main className="mx-auto max-w-[1100px] px-5 py-8 sm:px-8 lg:px-10">

        {/* =====================================================
            PAGE INTRO
        ===================================================== */}

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >

          <p className="mb-2 text-sm font-semibold text-[#6C4FD2]">
            PCB INSPECTION
          </p>

          <h2 className="text-3xl font-extrabold tracking-tight text-[#1F2340] sm:text-4xl">
            Upload a PCB image
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#777482]">
            Upload an image of a PCB to begin an AI-assisted quality
            inspection. You can review the image before starting the
            inspection.
          </p>

        </motion.div>


        {/* =====================================================
            STEPS
        ===================================================== */}

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-6 flex items-center gap-3"
        >

          {/* STEP 1 */}

          <div className="flex items-center gap-2">

            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#6C4FD2] text-xs font-bold text-white">
              1
            </div>

            <span className="text-xs font-bold text-[#343143]">
              Upload image
            </span>

          </div>


          <div className="h-px w-10 bg-[#DDD8E7]" />


          {/* STEP 2 */}

          <div className="flex items-center gap-2">

            <div className="flex h-7 w-7 items-center justify-center rounded-full border border-[#DCD7E6] bg-white text-xs font-bold text-[#AAA6B3]">
              2
            </div>

            <span className="text-xs font-medium text-[#AAA6B3]">
              Inspect
            </span>

          </div>


          <div className="h-px w-10 bg-[#DDD8E7]" />


          {/* STEP 3 */}

          <div className="flex items-center gap-2">

            <div className="flex h-7 w-7 items-center justify-center rounded-full border border-[#DCD7E6] bg-white text-xs font-bold text-[#AAA6B3]">
              3
            </div>

            <span className="text-xs font-medium text-[#AAA6B3]">
              Review
            </span>

          </div>

        </motion.div>


        {/* =====================================================
            MAIN CARD
        ===================================================== */}

        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.15 }}
          className="overflow-hidden rounded-2xl border border-[#E7E3ED] bg-white shadow-[0_12px_40px_rgba(31,35,64,0.05)]"
        >

          {/* =================================================
              CARD HEADER
          ================================================= */}

          <div className="border-b border-[#EEEAF3] px-6 py-5 sm:px-8">

            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6C4FD2]/10">
                <ImagePlus
                  size={19}
                  className="text-[#6C4FD2]"
                />
              </div>

              <div>

                <h3 className="text-sm font-extrabold text-[#343143]">
                  PCB Image
                </h3>

                <p className="mt-0.5 text-xs text-[#9995A4]">
                  Upload a clear image for inspection
                </p>

              </div>

            </div>

          </div>


          {/* =================================================
              UPLOAD AREA
          ================================================= */}

          <div className="p-6 sm:p-8">

            {!previewUrl ? (

              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`group flex min-h-[360px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 text-center transition-all ${
                  isDragging
                    ? "border-[#6C4FD2] bg-[#F5F2FB]"
                    : "border-[#DCD7E6] bg-[#FCFBFD] hover:border-[#BEB2E4] hover:bg-[#FAF8FF]"
                }`}
              >

                {/* ICON */}

                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#6C4FD2]/10 transition-transform duration-300 group-hover:scale-105">

                  <Upload
                    size={28}
                    className="text-[#6C4FD2]"
                  />

                </div>


                {/* TITLE */}

                <h4 className="mt-6 text-base font-extrabold text-[#343143]">
                  {isDragging
                    ? "Drop your PCB image here"
                    : "Upload your PCB image"}
                </h4>


                {/* DESCRIPTION */}

                <p className="mt-2 max-w-md text-sm leading-6 text-[#9995A4]">
                  Drag and drop your image here, or click to browse files
                </p>


                {/* BUTTON */}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#6C4FD2] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-[#6C4FD2]/20 transition-all hover:-translate-y-0.5 hover:bg-[#5B3FC0]"
                >
                  <ImagePlus size={16} />
                  Choose Image
                </button>


                {/* FORMAT */}

                <p className="mt-5 text-[10px] text-[#AAA6B3]">
                  Supported formats: JPG, JPEG, PNG • Maximum size: 10 MB
                </p>

              </div>

            ) : (

              /* =================================================
                 PREVIEW
              ================================================= */

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px]">

                {/* =================================================
                    IMAGE PREVIEW
                ================================================= */}

                <div className="relative flex min-h-[420px] items-center justify-center overflow-hidden rounded-2xl border border-[#E5E1EA] bg-[#171827] p-5">

                  <div className="flex h-full min-h-[380px] w-full items-center justify-center rounded-xl border border-white/10 bg-[#202134] p-4">

                    <img
                      src={previewUrl}
                      alt={`PCB preview - ${currentFileName}`}
                      className="max-h-[500px] max-w-full rounded-lg object-contain"
                    />

                  </div>


                  {/* REMOVE */}

                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-[#C24A4A]"
                    title="Remove image"
                  >
                    <X size={17} />
                  </button>

                </div>


                {/* =================================================
                    FILE INFORMATION
                ================================================= */}

                <div className="flex flex-col">

                  {/* FILE CARD */}

                  <div className="rounded-xl border border-[#E9E6F0] bg-[#FCFBFD] p-4">

                    <div className="flex items-start gap-3">

                      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-[#6C4FD2]/10">
                        <FileImage
                          size={17}
                          className="text-[#6C4FD2]"
                        />
                      </div>

                      <div className="min-w-0">

                        <p
                          className="truncate text-xs font-bold text-[#343143]"
                          title={currentFileName}
                        >
                          {currentFileName}
                        </p>

                        <p className="mt-1 text-[10px] text-[#9995A4]">
                          {fileSizeText}
                        </p>

                      </div>

                    </div>

                  </div>


                  {/* READY STATUS */}

                  <div className="mt-4 rounded-xl border border-[#D8EEEC] bg-[#F1FAF9] p-4">

                    <div className="flex items-center gap-2">

                      <CheckCircle2
                        size={17}
                        className="text-[#1FA9A3]"
                      />

                      <span className="text-xs font-bold text-[#16847F]">
                        Image ready for inspection
                      </span>

                    </div>

                    <p className="mt-2 text-[11px] leading-5 text-[#6E8C8A]">
                      Your PCB image has been loaded and is ready for the
                      inspection workflow.
                    </p>

                  </div>


                  {/* INFO */}

                  <div className="mt-4 flex gap-2 rounded-xl bg-[#F5F2FB] p-4">

                    <Info
                      size={16}
                      className="mt-0.5 flex-shrink-0 text-[#6C4FD2]"
                    />

                    <p className="text-[11px] leading-5 text-[#777482]">
                      Use a clear image where the PCB is visible and
                      reasonably well-lit for better inspection input quality.
                    </p>

                  </div>


                  {/* ACTION BUTTONS */}

                  <div className="mt-auto pt-6">

                    {isInspecting && (
                      <div className="mb-4">
                        <div className="mb-1 flex items-center justify-between text-xs font-semibold text-[#6C4FD2]">
                          <span>Processing Inspection & Cascade Engine...</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#E9E6F0]">
                          <div
                            className="h-full bg-gradient-to-r from-[#6C4FD2] to-[#1FA9A3] transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleRunInspection}
                      disabled={isSaving || isInspecting}
                      className={`group flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#6C4FD2]/20 transition-all ${
                        isSaving || isInspecting
                          ? "cursor-not-allowed bg-[#A99AE3]"
                          : "cursor-pointer bg-[#6C4FD2] hover:-translate-y-0.5 hover:bg-[#5B3FC0] hover:shadow-xl"
                      }`}
                    >

                      {isInspecting
                        ? "Inspecting PCB..."
                        : isSaving
                        ? "Saving image..."
                        : "Run Inspection"}

                      {!isSaving && !isInspecting && (
                        <ArrowRight
                          size={17}
                          className="transition-transform group-hover:translate-x-1"
                        />
                      )}

                    </button>


                    <button
                      type="button"
                      onClick={removeImage}
                      className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E2DEE9] bg-white px-5 py-3 text-xs font-bold text-[#777482] transition-all hover:border-[#CFC8DD] hover:bg-[#FAF8FF] hover:text-[#6C4FD2]"
                    >

                      <RotateCcw size={15} />

                      Choose another image

                    </button>

                  </div>

                </div>

              </div>

            )}


            {/* =================================================
                ERROR MESSAGE
            ================================================= */}

            {error && (

              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 flex items-start gap-3 rounded-xl border border-[#F1D4D4] bg-[#FFF5F5] px-4 py-3"
              >

                <X
                  size={16}
                  className="mt-0.5 flex-shrink-0 text-[#C24A4A]"
                />

                <p className="text-xs leading-5 text-[#A24A4A]">
                  {error}
                </p>

              </motion.div>

            )}


            {/* HIDDEN INPUT */}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              onChange={handleInputChange}
              className="hidden"
            />

          </div>


          {/* =================================================
              CARD FOOTER
          ================================================= */}

          <div className="flex flex-col gap-3 border-t border-[#EEEAF3] bg-[#FCFBFD] px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">

            <div className="flex items-center gap-2">

              <ShieldCheck
                size={16}
                className="text-[#6C4FD2]"
              />

              <span className="text-[10px] font-medium text-[#9995A4]">
                Human-guided inspection workflow
              </span>

            </div>

            <span className="text-[10px] text-[#AAA6B3]">
              AQDS • PCB Quality Inspection
            </span>

          </div>

        </motion.section>


        {/* =====================================================
            BOTTOM NOTE
        ===================================================== */}

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#E9E6F0] bg-white px-5 py-4">

          <Info
            size={17}
            className="mt-0.5 flex-shrink-0 text-[#6C4FD2]"
          />

          <p className="text-xs leading-5 text-[#858190]">
            AQDS currently focuses on PCB visual inspection. Inspection
            results will be generated through the connected AI inspection
            pipeline once the backend and model are integrated.
          </p>

        </div>

      </main>

    </div>
  );
}