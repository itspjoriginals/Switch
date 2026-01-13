import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  onAuthStateChanged 
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

// Register new user
export const registerUser = async (userData) => {
  try {
    const { email, password, name, phone, role } = userData;
    
    // Create auth user
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Store additional user data in Firestore
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      name,
      email,
      phone,
      role,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    return {
      success: true,
      message: 'User registered successfully!',
      user: {
        uid: user.uid,
        name,
        email,
        phone,
        role
      }
    };
  } catch (error) {
    console.error('Registration error:', error);
    
    // Handle specific error codes
    let errorMessage = 'Registration failed. Please try again.';
    
    if (error.code === 'auth/email-already-in-use') {
      errorMessage = 'Email already in use. Please login instead.';
    } else if (error.code === 'auth/invalid-email') {
      errorMessage = 'Invalid email address.';
    } else if (error.code === 'auth/weak-password') {
      errorMessage = 'Password should be at least 6 characters.';
    }
    
    throw new Error(errorMessage);
  }
};

// Login user
export const loginUser = async (credentials) => {
  try {
    const { email, password, role } = credentials;
    
    // Sign in with email and password
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Get user data from Firestore
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    
    if (!userDoc.exists()) {
      throw new Error('User data not found');
    }
    
    const userData = userDoc.data();
    
    // Check if role matches
    if (userData.role !== role) {
      await signOut(auth);
      throw new Error(`You are registered as ${userData.role}. Please login with correct role.`);
    }
    
    return {
      success: true,
      message: 'Login successful!',
      user: userData
    };
  } catch (error) {
    console.error('Login error:', error);
    
    let errorMessage = 'Login failed. Please try again.';
    
    if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found') {
      errorMessage = 'Invalid email or password.';
    } else if (error.code === 'auth/wrong-password') {
      errorMessage = 'Invalid password.';
    } else if (error.code === 'auth/too-many-requests') {
      errorMessage = 'Too many failed attempts. Please try again later.';
    } else if (error.message.includes('role')) {
      errorMessage = error.message;
    }
    
    throw new Error(errorMessage);
  }
};

// Logout user
export const logoutUser = async () => {
  try {
    await signOut(auth);
    return {
      success: true,
      message: 'Logged out successfully!'
    };
  } catch (error) {
    console.error('Logout error:', error);
    throw new Error('Logout failed. Please try again.');
  }
};

// Get current user data
export const getCurrentUser = async (uid) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    
    if (userDoc.exists()) {
      return userDoc.data();
    }
    
    return null;
  } catch (error) {
    console.error('Get user error:', error);
    throw new Error('Failed to fetch user data.');
  }
};

// Auth state observer
export const onAuthStateChange = (callback) => {
  return onAuthStateChanged(auth, async (user) => {
    if (user) {
      const userData = await getCurrentUser(user.uid);
      callback({ isAuthenticated: true, user: userData });
    } else {
      callback({ isAuthenticated: false, user: null });
    }
  });
};

export default {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
  onAuthStateChange
};