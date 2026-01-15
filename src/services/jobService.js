import { 
  collection, 
  addDoc, 
  doc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  onSnapshot,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../firebase';

// Adzuna API Configuration
const ADZUNA_APP_ID = import.meta.env.VITE_ADZUNA_APP_ID; 
const ADZUNA_API_KEY = import.meta.env.VITE_ADZUNA_API_KEY;
const ADZUNA_BASE_URL = 'https://api.adzuna.com/v1/api/jobs';

// Fetch jobs from Adzuna API
export const fetchAdzunaJobs = async (country = 'in', page = 1, resultsPerPage = 20, searchQuery = '') => {
  try {
    const url = `${ADZUNA_BASE_URL}/${country}/search/${page}?app_id=${ADZUNA_APP_ID}&app_key=${ADZUNA_API_KEY}&results_per_page=${resultsPerPage}&what=${searchQuery}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error('Failed to fetch jobs from Adzuna');
    }
    
    const data = await response.json();
    
    // Transform Adzuna jobs to our format
    const transformedJobs = data.results.map(job => ({
      id: `adzuna_${job.id}`,
      title: job.title,
      description: job.description,
      category: job.category?.label || 'Other',
      country: job.location?.area?.[3] || country.toUpperCase(),
      city: job.location?.area?.[0] || 'N/A',
      location: job.location?.display_name || 'N/A',
      salaryMin: job.salary_min || null,
      salaryMax: job.salary_max || null,
      fixedSalary: null,
      expired: false,
      companyName: job.company?.display_name || 'N/A',
      companyLogo: null,
      applyUrl: job.redirect_url,
      jobPostedOn: job.created ? new Date(job.created).toLocaleDateString() : new Date().toLocaleDateString(),
      source: 'adzuna',
      adzunaId: job.id
    }));
    
    return {
      jobs: transformedJobs,
      totalCount: data.count
    };
  } catch (error) {
    console.error('Adzuna API error:', error);
    return {
      jobs: [],
      totalCount: 0
    };
  }
};

// Post a new job (Employer only)
export const postJob = async (jobData, userId, userEmail, userName) => {
  try {
    const jobDoc = {
      ...jobData,
      postedBy: userId,
      postedByEmail: userEmail,
      postedByName: userName,
      jobPostedOn: new Date().toLocaleDateString(),
      source: 'user',
      expired: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    
    const docRef = await addDoc(collection(db, 'jobs'), jobDoc);
    
    return {
      success: true,
      message: 'Job posted successfully!',
      jobId: docRef.id
    };
  } catch (error) {
    console.error('Post job error:', error);
    throw new Error('Failed to post job. Please try again.');
  }
};

// Get all jobs (User jobs + Adzuna jobs)
export const getAllJobs = async (includeAdzuna = true) => {
  try {
    // Fetch user-posted jobs from Firestore
    const jobsQuery = query(
      collection(db, 'jobs'),
      where('expired', '==', false),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(jobsQuery);
    const userJobs = querySnapshot.docs.map(doc => ({
      _id: doc.id,
      ...doc.data(),
      jobPostedOn: doc.data().createdAt?.toDate().toLocaleDateString() || new Date().toLocaleDateString()
    }));
    
    // Fetch Adzuna jobs if requested
    let adzunaJobs = [];
    if (includeAdzuna) {
      const adzunaData = await fetchAdzunaJobs('in', 1, 20);
      adzunaJobs = adzunaData.jobs.map(job => ({
        _id: job.id,
        ...job
      }));
    }
    
    // Combine and return
    const allJobs = [...userJobs, ...adzunaJobs];
    
    return {
      jobs: allJobs,
      userJobsCount: userJobs.length,
      adzunaJobsCount: adzunaJobs.length
    };
  } catch (error) {
    console.error('Get all jobs error:', error);
    throw new Error('Failed to fetch jobs.');
  }
};

// Get jobs posted by specific employer
export const getMyJobs = async (userId) => {
  try {
    const jobsQuery = query(
      collection(db, 'jobs'),
      where('postedBy', '==', userId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(jobsQuery);
    const jobs = querySnapshot.docs.map(doc => ({
      _id: doc.id,
      ...doc.data()
    }));
    
    return { myJobs: jobs };
  } catch (error) {
    console.error('Get my jobs error:', error);
    throw new Error('Failed to fetch your jobs.');
  }
};

// Get single job by ID
export const getJobById = async (jobId) => {
  try {
    // 1. Try fetching from Firestore first (Standard Jobs)
    // Most jobs will be here. We check this first to avoid API overhead.
    try {
      const jobDoc = await getDoc(doc(db, 'jobs', jobId));
      if (jobDoc.exists()) {
        return {
          job: {
            _id: jobDoc.id,
            ...jobDoc.data()
          }
        };
      }
    } catch (e) {
      // If Firestore fails (e.g., invalid ID format), we continue to Adzuna check
      console.log("Not a Firestore ID, checking Adzuna...");
    }

    // 2. Check if it's an Adzuna job
    if (jobId.startsWith('adzuna_')) {
      // Adzuna doesn't have a "get by ID" endpoint in the free tier easily.
      // We check the local storage or re-fetch. 
      // BEST PRACTICE: Pass the job data via state or use a wider search.
      const adzunaId = jobId.replace('adzuna_', '');

      // We fetch a larger batch to increase the chance of finding it
      const adzunaData = await fetchAdzunaJobs('in', 1, 50);
      const job = adzunaData.jobs.find(j => String(j.adzunaId) === String(adzunaId));

      if (job) {
        return { job: { _id: job.id, ...job } };
      }
    }

    // 3. If neither found
    throw new Error('Job not found');

  } catch (error) {
    console.error('Get job error:', error);
    throw new Error(error.message || 'Failed to fetch job details.');
  }
};


// Update job (Employer only, user jobs only)
export const updateJob = async (jobId, updatedData, userId) => {
  try {
    const jobRef = doc(db, 'jobs', jobId);
    const jobDoc = await getDoc(jobRef);
    
    if (!jobDoc.exists()) {
      throw new Error('Job not found');
    }
    
    const jobData = jobDoc.data();
    
    // Check if user owns this job
    if (jobData.postedBy !== userId) {
      throw new Error('Unauthorized: You can only update your own jobs');
    }
    
    // Check if it's a user-posted job
    if (jobData.source !== 'user') {
      throw new Error('Cannot update jobs from external sources');
    }
    
    await updateDoc(jobRef, {
      ...updatedData,
      updatedAt: serverTimestamp()
    });
    
    return {
      success: true,
      message: 'Job updated successfully!'
    };
  } catch (error) {
    console.error('Update job error:', error);
    throw new Error(error.message || 'Failed to update job.');
  }
};

// Delete job (Employer only, user jobs only)
export const deleteJob = async (jobId, userId) => {
  try {
    const jobRef = doc(db, 'jobs', jobId);
    const jobDoc = await getDoc(jobRef);
    
    if (!jobDoc.exists()) {
      throw new Error('Job not found');
    }
    
    const jobData = jobDoc.data();
    
    // Check if user owns this job
    if (jobData.postedBy !== userId) {
      throw new Error('Unauthorized: You can only delete your own jobs');
    }
    
    // Check if it's a user-posted job
    if (jobData.source !== 'user') {
      throw new Error('Cannot delete jobs from external sources');
    }
    
    await deleteDoc(jobRef);
    
    return {
      success: true,
      message: 'Job deleted successfully!'
    };
  } catch (error) {
    console.error('Delete job error:', error);
    throw new Error(error.message || 'Failed to delete job.');
  }
};

// Real-time listener for all jobs
export const subscribeToJobs = (callback) => {
  const jobsQuery = query(
    collection(db, 'jobs'),
    where('expired', '==', false),
    orderBy('createdAt', 'desc')
  );
  
  return onSnapshot(jobsQuery, (snapshot) => {
    const jobs = snapshot.docs.map(doc => ({
      _id: doc.id,
      ...doc.data()
    }));
    callback(jobs);
  }, (error) => {
    console.error('Jobs subscription error:', error);
  });
};

// Real-time listener for employer's jobs
export const subscribeToMyJobs = (userId, callback) => {
  const jobsQuery = query(
    collection(db, 'jobs'),
    where('postedBy', '==', userId),
    orderBy('createdAt', 'desc')
  );
  
  return onSnapshot(jobsQuery, (snapshot) => {
    const jobs = snapshot.docs.map(doc => ({
      _id: doc.id,
      ...doc.data()
    }));
    callback(jobs);
  }, (error) => {
    console.error('My jobs subscription error:', error);
  });
};

export default {
  fetchAdzunaJobs,
  postJob,
  getAllJobs,
  getMyJobs,
  getJobById,
  updateJob,
  deleteJob,
  subscribeToJobs,
  subscribeToMyJobs
};