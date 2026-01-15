import React from "react";

const ResumeModal = ({ imageUrl, fileType, onClose }) => {
  const isPDF = fileType === 'application/pdf';
  const isBase64 = imageUrl && imageUrl.startsWith('data:');

  const handleDownload = () => {
    if (isBase64) {
      // For base64, create a blob and download
      const link = document.createElement('a');
      link.href = imageUrl;
      link.download = `resume_${Date.now()}.${isPDF ? 'pdf' : 'jpg'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      // For URLs, open in new window
      window.open(imageUrl, '_blank');
    }
  };

  return (
    <div className="resume-modal">
      <div className="modal-content">
        <span className="close" onClick={onClose}>
          &times;
        </span>
        {isPDF ? (
          <div style={{ width: '100%', height: '90vh' }}>
            {isBase64 ? (
              <iframe
                src={imageUrl}
                style={{
                  width: '100%',
                  height: '100%',
                  border: 'none'
                }}
                title="Resume PDF"
              />
            ) : (
              <iframe
                src={`${imageUrl}#toolbar=0`}
                style={{
                  width: '100%',
                  height: '100%',
                  border: 'none'
                }}
                title="Resume PDF"
              />
            )}
            <div style={{ textAlign: 'center', marginTop: '10px' }}>
              <button
                onClick={handleDownload}
                style={{
                  display: 'inline-block',
                  padding: '10px 20px',
                  backgroundColor: '#2557a7',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  marginTop: '10px'
                }}
              >
                {isBase64 ? 'Download Resume' : 'Open in New Tab'}
              </button>
            </div>
          </div>
        ) : (
          <img src={imageUrl} alt="resume" />
        )}
      </div>
    </div>
  );
};

export default ResumeModal;