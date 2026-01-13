import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  getDoc
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase';

// Upload resume to Firebase Storage
export const uploadResume = async (file, userId) => {
  try {
    // Validate storage is initialized
    if (!storage) {
      throw new Error('Firebase Storage is not initialized. Please check your Firebase configuration.');
    }

    // Create a unique filename
    const timestamp = Date.now();
    const fileExtension = file.name.split('.').pop();
    const fileName = `${timestamp}_${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`;
    const storageRef = ref(storage, `resumes/${userId}/${fileName}`);

    console.log('Uploading file:', fileName, 'Type:', file.type, 'Size:', file.size);

    // Upload file with metadata
    const metadata = {
      contentType: file.type,
      customMetadata: {
        uploadedBy: userId,
        uploadedAt: new Date().toISOString()
      }
    };

    const snapshot = await uploadBytes(storageRef, file, metadata);
    console.log('Upload successful:', snapshot);

    // Get download URL
    const downloadURL = await getDownloadURL(snapshot.ref);
    console.log('Download URL:', downloadURL);

    return {
      url: downloadURL,
      name: fileName,
      type: file.type,
      size: file.size,
      uploadedAt: new Date()
    };
  } catch (error) {
    console.error('Resume upload error:', error);

    // Provide specific error messages
    if (error.code === 'storage/unauthorized') {
      throw new Error('You do not have permission to upload files. Please check Firebase Storage rules.');
    } else if (error.code === 'storage/canceled') {
      throw new Error('Upload was canceled.');
    } else if (error.code === 'storage/unknown') {
      throw new Error('An unknown error occurred during upload. Please check your internet connection.');
    } else {
      throw new Error(error.message || 'Failed to upload resume. Please try again.');
    }
  }
};

// Submit job application
export const submitApplication = async (applicationData, resumeFile, userId, userName, userEmail) => {
  try {
    // First, upload the resume
    console.log('Starting application submission...');
    const resumeData = await uploadResume(resumeFile, userId);
    console.log('Resume uploaded successfully');

    // Get job details to find employer
    const jobRef = doc(db, 'jobs', applicationData.jobId);
    const jobDoc = await getDoc(jobRef);

    if (!jobDoc.exists()) {
      throw new Error('Job not found');
    }

    const jobData = jobDoc.data();
    console.log('Job data retrieved:', jobData.title);

    // Create application document
    const applicationDoc = {
      jobId: applicationData.jobId,
      jobTitle: jobData.title,
      applicantId: userId,
      employerId: jobData.postedBy,
      name: applicationData.name,
      email: applicationData.email,
      phone: applicationData.phone,
      address: applicationData.address,
      coverLetter: applicationData.coverLetter,
      resume: resumeData,
      status: 'pending',
      appliedAt: new Date(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    const docRef = await addDoc(collection(db, 'applications'), applicationDoc);
    console.log('Application submitted with ID:', docRef.id);

    return {
      success: true,
      message: 'Application submitted successfully!',
      applicationId: docRef.id
    };
  } catch (error) {
    console.error('Submit application error:', error);
    throw new Error(error.message || 'Failed to submit application. Please try again.');
  }
};

// Get applications for job seeker
export const getJobSeekerApplications = async (userId) => {
  try {
    const applicationsQuery = query(
      collection(db, 'applications'),
      where('applicantId', '==', userId),
      orderBy('appliedAt', 'desc')
    );

    const querySnapshot = await getDocs(applicationsQuery);
    const applications = querySnapshot.docs.map(doc => ({
      _id: doc.id,
      ...doc.data(),
      appliedAt: doc.data().appliedAt?.toDate?.() || new Date()
    }));

    return { applications };
  } catch (error) {
    console.error('Get job seeker applications error:', error);
    throw new Error('Failed to fetch your applications.');
  }
};

// Get applications for employer
export const getEmployerApplications = async (userId) => {
  try {
    const applicationsQuery = query(
      collection(db, 'applications'),
      where('employerId', '==', userId),
      orderBy('appliedAt', 'desc')
    );

    const querySnapshot = await getDocs(applicationsQuery);
    const applications = querySnapshot.docs.map(doc => ({
      _id: doc.id,
      ...doc.data(),
      appliedAt: doc.data().appliedAt?.toDate?.() || new Date()
    }));

    return { applications };
  } catch (error) {
    console.error('Get employer applications error:', error);
    throw new Error('Failed to fetch applications.');
  }
};

// Delete application (Job Seeker only)
export const deleteApplication = async (applicationId, userId) => {
  try {
    const applicationRef = doc(db, 'applications', applicationId);
    const applicationDoc = await getDoc(applicationRef);

    if (!applicationDoc.exists()) {
      throw new Error('Application not found');
    }

    const applicationData = applicationDoc.data();

    // Check if user owns this application
    if (applicationData.applicantId !== userId) {
      throw new Error('Unauthorized: You can only delete your own applications');
    }

    await deleteDoc(applicationRef);

    return {
      success: true,
      message: 'Application deleted successfully!'
    };
  } catch (error) {
    console.error('Delete application error:', error);
    throw new Error(error.message || 'Failed to delete application.');
  }
};

// Real-time listener for job seeker applications
export const subscribeToJobSeekerApplications = (userId, callback) => {
  const applicationsQuery = query(
    collection(db, 'applications'),
    where('applicantId', '==', userId),
    orderBy('appliedAt', 'desc')
  );

  return onSnapshot(applicationsQuery, (snapshot) => {
    const applications = snapshot.docs.map(doc => ({
      _id: doc.id,
      ...doc.data()
    }));
    callback(applications);
  }, (error) => {
    console.error('Job seeker applications subscription error:', error);
  });
};

// Real-time listener for employer applications
export const subscribeToEmployerApplications = (userId, callback) => {
  const applicationsQuery = query(
    collection(db, 'applications'),
    where('employerId', '==', userId),
    orderBy('appliedAt', 'desc')
  );

  return onSnapshot(applicationsQuery, (snapshot) => {
    const applications = snapshot.docs.map(doc => ({
      _id: doc.id,
      ...doc.data()
    }));
    callback(applications);
  }, (error) => {
    console.error('Employer applications subscription error:', error);
  });
};

// Update application status (Employer only)
export const updateApplicationStatus = async (applicationId, status, userId) => {
  try {
    const applicationRef = doc(db, 'applications', applicationId);
    const applicationDoc = await getDoc(applicationRef);

    if (!applicationDoc.exists()) {
      throw new Error('Application not found');
    }

    const applicationData = applicationDoc.data();

    // Check if user is the employer for this application
    if (applicationData.employerId !== userId) {
      throw new Error('Unauthorized: Only the employer can update application status');
    }

    await updateDoc(applicationRef, {
      status,
      updatedAt: serverTimestamp()
    });

    return {
      success: true,
      message: 'Application status updated successfully!'
    };
  } catch (error) {
    console.error('Update application status error:', error);
    throw new Error(error.message || 'Failed to update application status.');
  }
};

export default {
  uploadResume,
  submitApplication,
  getJobSeekerApplications,
  getEmployerApplications,
  deleteApplication,
  subscribeToJobSeekerApplications,
  subscribeToEmployerApplications,
  updateApplicationStatus
};