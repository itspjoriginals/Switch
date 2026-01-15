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
import { db } from '../firebase';

// Convert file to base64
const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
};

// Upload resume (store as base64 in Firestore)
export const uploadResume = async (file, userId) => {
  try {
    console.log('Converting file to base64...', file.name, file.type, file.size);

    // Convert file to base64
    const base64String = await fileToBase64(file);

    console.log('File converted successfully');

    return {
      url: base64String, // This is the base64 data URL
      name: file.name,
      type: file.type,
      size: file.size,
      uploadedAt: new Date(),
      uploadedBy: userId
    };
  } catch (error) {
    console.error('Resume conversion error:', error);
    throw new Error('Failed to process resume. Please try again.');
  }
};

// Submit job application
export const submitApplication = async (applicationData, resumeFile, userId, userName, userEmail) => {
  try {
    console.log('Starting application submission...');

    // Check file size (limit to 2MB for base64 storage)
    if (resumeFile.size > 2 * 1024 * 1024) {
      throw new Error('File size must be less than 2MB. Please compress your file or use a smaller version.');
    }

    // Process the resume
    const resumeData = await uploadResume(resumeFile, userId);
    console.log('Resume processed successfully');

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

    const { updateDoc } = await import('firebase/firestore');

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

// Add note to application (Employer only)
export const addApplicationNote = async (applicationId, note, userId) => {
  try {
    const applicationRef = doc(db, 'applications', applicationId);
    const applicationDoc = await getDoc(applicationRef);

    if (!applicationDoc.exists()) {
      throw new Error('Application not found');
    }

    const applicationData = applicationDoc.data();

    // Check if user is the employer for this application
    if (applicationData.employerId !== userId) {
      throw new Error('Unauthorized: Only the employer can send notes');
    }

    const { updateDoc, arrayUnion } = await import('firebase/firestore');

    // FIXED: Create plain object without serverTimestamp inside arrayUnion
    const noteData = {
      text: note,
      sentBy: userId,
      sentAt: new Date().toISOString() // Use ISO string instead of Timestamp
    };

    await updateDoc(applicationRef, {
      notes: arrayUnion(noteData),
      updatedAt: serverTimestamp() // serverTimestamp only at root level
    });

    return {
      success: true,
      message: 'Note sent successfully!'
    };
  } catch (error) {
    console.error('Add note error:', error);
    throw new Error(error.message || 'Failed to send note.');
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
  updateApplicationStatus,
  addApplicationNote
};