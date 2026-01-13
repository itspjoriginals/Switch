import React from "react";

const ResumeModal = ({ imageUrl, fileType, onClose }) => {
  const isPDF = fileType === 'application/pdf';

  return (
    <div className="resume-modal">
      <div className="modal-content">
        <span className="close" onClick={onClose}>
          &times;
        </span>
        {isPDF ? (
          <div style={{ width: '100%', height: '90vh' }}>
            <iframe
              src={imageUrl}
              style={{
                width: '100%',
                height: '100%',
                border: 'none'
              }}
              title="Resume PDF"
            />
            <div style={{ textAlign: 'center', marginTop: '10px' }}>
              <a
                href={imageUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-block',
                  padding: '10px 20px',
                  backgroundColor: '#2557a7',
                  color: 'white',
                  textDecoration: 'none',
                  borderRadius: '5px',
                  marginTop: '10px'
                }}
              >
                Open in New Tab
              </a>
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