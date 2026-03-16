const mockMentors = [
  {
    name: "Priya Sharma", email: "priya.sharma@mentor.com", password: "mentor123",
    role: "mentor", title: "Senior Software Engineer", company: "Google",
    domain: "Technology", skills: ["Web Development","System Design","DSA","Cloud Architecture"],
    experience: 8, rating: 4.9, reviews: 124,
    bio: "Ex-Amazon, now at Google. I help candidates crack FAANG interviews and transition into top tech companies.",
    avatar: "PS", availableSlots: ["Mon 10:00 AM","Wed 3:00 PM","Fri 11:00 AM","Sat 2:00 PM"],
    price: 500, totalSessions: 248
  },
  {
    name: "Arjun Mehta", email: "arjun.mehta@mentor.com", password: "mentor123",
    role: "mentor", title: "Product Manager", company: "Microsoft",
    domain: "Product Management", skills: ["Product Strategy","Roadmapping","User Research","Agile"],
    experience: 6, rating: 4.8, reviews: 89,
    bio: "PM at Microsoft with expertise in B2B SaaS. I guide aspiring PMs through case studies and career transitions.",
    avatar: "AM", availableSlots: ["Tue 2:00 PM","Thu 4:00 PM","Sat 10:00 AM","Sun 3:00 PM"],
    price: 600, totalSessions: 178
  },
  {
    name: "Sneha Patil", email: "sneha.patil@mentor.com", password: "mentor123",
    role: "mentor", title: "Data Scientist", company: "Flipkart",
    domain: "Data Science", skills: ["Machine Learning","Python","SQL","Deep Learning"],
    experience: 5, rating: 4.7, reviews: 67,
    bio: "Data Scientist at Flipkart. Passionate about teaching ML concepts and helping data enthusiasts.",
    avatar: "SP", availableSlots: ["Mon 5:00 PM","Wed 11:00 AM","Sun 2:00 PM","Fri 4:00 PM"],
    price: 450, totalSessions: 134
  },
  {
    name: "Rahul Verma", email: "rahul.verma@mentor.com", password: "mentor123",
    role: "mentor", title: "Startup Founder & CEO", company: "TechVentures",
    domain: "Entrepreneurship", skills: ["Fundraising","Business Strategy","Leadership","Marketing"],
    experience: 10, rating: 4.9, reviews: 201,
    bio: "Founded 2 startups, raised $5M. I mentor aspiring founders on ideation, product-market fit, and fundraising.",
    avatar: "RV", availableSlots: ["Tue 10:00 AM","Thu 6:00 PM","Fri 3:00 PM","Sat 5:00 PM"],
    price: 800, totalSessions: 402
  },
  {
    name: "Kavita Nair", email: "kavita.nair@mentor.com", password: "mentor123",
    role: "mentor", title: "UX Design Lead", company: "Adobe",
    domain: "Design", skills: ["UI/UX Design","Figma","Design Thinking","Prototyping"],
    experience: 7, rating: 4.8, reviews: 93,
    bio: "Lead UX Designer at Adobe. I help designers build strong portfolios and crack design interviews.",
    avatar: "KN", availableSlots: ["Mon 3:00 PM","Wed 5:00 PM","Sat 11:00 AM","Thu 1:00 PM"],
    price: 550, totalSessions: 186
  },
  {
    name: "Vikram Singh", email: "vikram.singh@mentor.com", password: "mentor123",
    role: "mentor", title: "Investment Banking Associate", company: "Goldman Sachs",
    domain: "Finance", skills: ["Investment Banking","Financial Modeling","Valuation","CFA Prep"],
    experience: 9, rating: 4.6, reviews: 78,
    bio: "Associate at Goldman Sachs. Expert in investment banking interviews, CFA prep, and financial modeling.",
    avatar: "VS", availableSlots: ["Tue 9:00 AM","Thu 2:00 PM","Fri 5:00 PM","Sun 10:00 AM"],
    price: 700, totalSessions: 156
  }
];

module.exports = mockMentors;