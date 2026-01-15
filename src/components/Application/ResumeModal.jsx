import React from "react";

const ResumeModal = ({ imageUrl, fileType, onClose }) => {
  const isPDF = fileType === "application/pdf";
  const isBase64 = imageUrl && imageUrl.startsWith("data:");

  const handleDownload = () => {
    if (isBase64) {
      const link = document.createElement("a");
      link.href = imageUrl;
      link.download = `resume_${Date.now()}.${isPDF ? "pdf" : "jpg"}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      window.open(imageUrl, "_blank");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      {/* Modal */}
      <div className="relative w-full max-w-5xl mx-4 bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="text-lg font-semibold text-gray-900">
            Resume Preview
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-900 text-2xl leading-none"
            aria-label="Close"
          >
            &times;
          </button>
        </div>

        {/* Content */}
        <div className="p-4 bg-gray-50">
          {isPDF ? (
            <div className="w-full h-[70vh] rounded-lg overflow-hidden bg-white border">
              <iframe
                src={
                  isBase64
                    ? imageUrl
                    : `${imageUrl}#toolbar=0&navpanes=0`
                }
                title="Resume PDF"
                className="w-full h-full border-none"
              />
            </div>
          ) : (
            <div className="flex justify-center items-center max-h-[70vh] overflow-auto bg-white rounded-lg border p-4">
              <img
                src={imageUrl}
                alt="resume"
                className="max-w-full rounded-lg shadow-sm"
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 border-t bg-white">
          <p className="text-sm text-gray-500">
            {isPDF
              ? "PDF resume preview"
              : "Image resume preview"}
          </p>

          <div className="flex gap-3">
            <button
              onClick={handleDownload}
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition"
            >
              {isBase64 ? "Download Resume" : "Open in New Tab"}
            </button>

            <button
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 transition"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeModal;
