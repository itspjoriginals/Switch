// Standardized Job Categories (based on LinkedIn, Naukri, Wellfound)
export const JOB_CATEGORIES = [
  "Software Development",
  "Data Science & Analytics",
  "Product Management",
  "Design (UI/UX)",
  "Marketing & Communications",
  "Sales & Business Development",
  "Human Resources",
  "Finance & Accounting",
  "Operations & Supply Chain",
  "Customer Success & Support",
  "Engineering (Non-Software)",
  "Legal & Compliance",
  "Healthcare & Medical",
  "Education & Training",
  "Consulting",
  "Real Estate",
  "Retail & E-commerce",
  "Manufacturing",
  "Information Technology",
  "Quality Assurance & Testing",
  "DevOps & Cloud",
  "Cybersecurity",
  "Mobile Development",
  "Web Development",
  "Artificial Intelligence & ML",
  "Blockchain & Web3",
  "Game Development",
  "Content Writing & Editing",
  "Graphic Design & Animation",
  "Other"
];

// Map old categories to new standardized ones
export const CATEGORY_MAPPING = {
  "Graphics & Design": "Graphic Design & Animation",
  "Mobile App Development": "Mobile Development",
  "Frontend Web Development": "Web Development",
  "MERN Stack Development": "Web Development",
  "MEAN Stack Development": "Web Development",
  "MEVN Stack Development": "Web Development",
  "Business Development Executive": "Sales & Business Development",
  "Account & Finance": "Finance & Accounting",
  "Artificial Intelligence": "Artificial Intelligence & ML",
  "Video Animation": "Graphic Design & Animation",
  "Data Entry Operator": "Operations & Supply Chain"
};

// For Adzuna API category mapping
export const ADZUNA_CATEGORY_MAPPING = {
  "it-jobs": "Information Technology",
  "engineering-jobs": "Engineering (Non-Software)",
  "sales-jobs": "Sales & Business Development",
  "customer-services-jobs": "Customer Success & Support",
  "healthcare-nursing-jobs": "Healthcare & Medical",
  "hospitality-catering-jobs": "Retail & E-commerce",
  "trade-construction-jobs": "Manufacturing",
  "accounting-finance-jobs": "Finance & Accounting",
  "legal-jobs": "Legal & Compliance",
  "hr-jobs": "Human Resources",
  "marketing-jobs": "Marketing & Communications",
  "scientific-qa-jobs": "Quality Assurance & Testing",
  "admin-jobs": "Operations & Supply Chain",
  "teaching-jobs": "Education & Training",
  "other-jobs": "Other"
};

export default JOB_CATEGORIES;