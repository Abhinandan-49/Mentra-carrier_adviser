const College = require('../models/College');

// Sample in-memory colleges list for fallback mode
const mockColleges = [
  {
    _id: "mock-college-1",
    name: "University of Jammu",
    courses: ["Arts", "Science", "Commerce", "Law"],
    location: "Jammu, Jammu and Kashmir",
    description: "The University of Jammu is a prestigious state university offering a wide range of undergraduate and postgraduate courses. It is a hub for higher education in the region with a focus on research and academic excellence.",
    website: "https://www.jammuuniversity.ac.in/",
    phone: "+91-191-2435248",
    email: "registrar@jammuuniversity.ac.in",
    image: "https://placehold.co/600x400/1e293b/94a3b8?text=University+of+Jammu",
    coordinates: { latitude: 32.7196, longitude: 74.8681 }
  },
  {
    _id: "mock-college-2",
    name: "National Institute of Technology (NIT), Srinagar",
    courses: ["Engineering", "Technology", "Management"],
    location: "Srinagar, Jammu and Kashmir",
    description: "NIT Srinagar is a premier technical institute. It is located on the banks of Dal Lake and is known for its excellent engineering, technology, and management programs. It attracts students from all over India.",
    website: "https://www.nitsri.ac.in/",
    phone: "+91-194-2422032",
    email: "info@nitsri.ac.in",
    image: "https://placehold.co/600x400/1e293b/94a3b8?text=NIT+Srinagar",
    coordinates: { latitude: 34.1287, longitude: 74.8424 }
  },
  {
    _id: "mock-college-3",
    name: "SKUAST of Kashmir",
    courses: ["Agriculture", "Veterinary Science", "Horticulture"],
    location: "Srinagar, Jammu and Kashmir",
    description: "SKUAST is a specialized university focused on agricultural sciences, veterinary science, and horticulture. Its mission is to boost the regional economy through advanced research and education in agriculture.",
    website: "https://www.skuastkashmir.ac.in/",
    phone: "+91-194-2462159",
    email: "registrar@skuastkashmir.ac.in",
    image: "https://placehold.co/600x400/1e293b/94a3b8?text=SKUAST+Kashmir",
    coordinates: { latitude: 34.1500, longitude: 74.8800 }
  },
  {
    _id: "mock-college-4",
    name: "Government College for Women, Parade Ground",
    courses: ["Arts", "Science", "Commerce"],
    location: "Jammu, Jammu and Kashmir",
    description: "Government College for Women, Parade Ground, is a premier institution for female education in Jammu. It offers a diverse range of undergraduate programs and is known for its high academic standards and supportive environment.",
    website: "https://www.gcwparade.in/",
    phone: "+91-191-2544336",
    email: "gcwparade@gmail.com",
    image: "https://placehold.co/600x400/1e293b/94a3b8?text=GCW+Parade+Jammu",
    coordinates: { latitude: 32.7300, longitude: 74.8600 }
  },
  {
    _id: "mock-college-5",
    name: "Amar Singh College, Srinagar",
    courses: ["Arts", "Science", "Commerce", "B.Voc"],
    location: "Srinagar, Jammu and Kashmir",
    description: "Amar Singh College is a historic and autonomous college located in Srinagar. Known for its beautiful architecture and a commitment to quality education, it offers a wide array of programs.",
    website: "http://www.amarsinghcollege.ac.in/",
    phone: "+91-194-2503204",
    email: "amarsinghcollege@gmail.com",
    image: "https://placehold.co/600x400/1e293b/94a3b8?text=Amar+Singh+College",
    coordinates: { latitude: 34.0700, longitude: 74.8000 }
  },
  {
    _id: "mock-college-6",
    name: "Government Degree College, Kathua",
    courses: ["Arts", "Science", "Commerce"],
    location: "Kathua, Jammu and Kashmir",
    description: "Government Degree College, Kathua, is a prominent educational institution in the Jammu region. It provides quality higher education and plays a vital role in the academic development of the district.",
    website: "https://www.gdckathua.edu.in/",
    phone: "+91-1922-234204",
    email: "principal@gdckathua.edu.in",
    image: "https://placehold.co/600x400/1e293b/94a3b8?text=GDC+Kathua",
    coordinates: { latitude: 32.3700, longitude: 75.5200 }
  },
  {
    _id: "mock-college-7",
    name: "Sri Pratap (SP) College, Srinagar",
    courses: ["Arts", "Science"],
    location: "Srinagar, Jammu and Kashmir",
    description: "Sri Pratap (SP) College is one of the oldest and most respected colleges in Srinagar, established in 1905. It has a rich academic history and offers programs in both arts and sciences.",
    website: "http://www.spcollege.co.in/",
    phone: "+91-194-2476828",
    email: "spcollege@gmail.com",
    image: "https://placehold.co/600x400/1e293b/94a3b8?text=SP+College+Srinagar",
    coordinates: { latitude: 34.0833, longitude: 74.8000 }
  },
  {
    _id: "mock-college-8",
    name: "Government Medical College, Jammu",
    courses: ["MBBS", "MD", "Surgery"],
    location: "Jammu, Jammu and Kashmir",
    description: "Government Medical College, Jammu, is a leading medical institution in the region. It is affiliated with the University of Jammu and provides top-tier education and healthcare services.",
    website: "https://www.gmcjammu.nic.in/",
    phone: "+91-191-2584242",
    email: "gmcjammu-jk@nic.in",
    image: "https://placehold.co/600x400/1e293b/94a3b8?text=GMC+Jammu",
    coordinates: { latitude: 32.7350, longitude: 74.8700 }
  },
  {
    _id: "mock-college-9",
    name: "Government Degree College, Udhampur",
    courses: ["Arts", "Science", "Commerce"],
    location: "Udhampur, Jammu and Kashmir",
    description: "Government Degree College, Udhampur, is a reputable co-educational institution providing quality higher education. It is affiliated with the University of Jammu and offers a variety of undergraduate programs.",
    website: "https://www.gdcudhampur.edu.in/",
    phone: "+91-1992-273010",
    email: "principal@gdcudhampur.edu.in",
    image: "https://placehold.co/600x400/1e293b/94a3b8?text=GDC+Udhampur",
    coordinates: { latitude: 32.9300, longitude: 75.1300 }
  },
  {
    _id: "mock-college-10",
    name: "Government College of Engineering and Technology (GCET), Jammu",
    courses: ["Engineering", "Civil", "Mechanical", "Computer Science"],
    location: "Jammu, Jammu and Kashmir",
    description: "The Government College of Engineering and Technology (GCET), Jammu, is a leading government college for engineering and technology. It is affiliated with the University of Jammu and offers multiple engineering disciplines.",
    website: "https://www.gcetjammu.org/",
    phone: "+91-191-2531608",
    email: "gcet.jammu@gmail.com",
    image: "https://placehold.co/600x400/1e293b/94a3b8?text=GCET+Jammu",
    coordinates: { latitude: 32.7400, longitude: 74.8200 }
  },
  {
    _id: "mock-college-11",
    name: "Islamic University of Science and Technology (IUST)",
    courses: ["Engineering", "Management", "Science", "Humanities"],
    location: "Awantipora, Jammu and Kashmir",
    description: "The Islamic University of Science and Technology (IUST) is a public university located in Awantipora. It focuses on providing quality education in science, technology, and management.",
    website: "https://www.iust.ac.in/",
    phone: "+91-1933-247954",
    email: "info@iust.ac.in",
    image: "https://placehold.co/600x400/1e293b/94a3b8?text=IUST+Awantipora",
    coordinates: { latitude: 33.9200, longitude: 74.9800 }
  },
  {
    _id: "mock-college-12",
    name: "Cluster University of Jammu",
    courses: ["Arts", "Science", "Commerce", "Education"],
    location: "Jammu, Jammu and Kashmir",
    description: "The Cluster University of Jammu was established to provide quality education by integrating several colleges in the region. It offers various professional and non-professional courses.",
    website: "http://www.clujammu.in/",
    phone: "+91-191-2565154",
    email: "info@clujammu.in",
    image: "https://placehold.co/600x400/1e293b/94a3b8?text=Cluster+University+Jammu",
    coordinates: { latitude: 32.7150, longitude: 74.8700 }
  }
];

// Get all colleges or search/filter them
exports.getColleges = async (req, res) => {
  try {
    const { q } = req.query;

    if (process.env.USE_MOCK_DB === 'true') {
      if (!q) {
        return res.json(mockColleges);
      }
      const searchLower = q.toLowerCase();
      const filtered = mockColleges.filter(col => 
        col.name.toLowerCase().includes(searchLower) ||
        col.location.toLowerCase().includes(searchLower) ||
        col.courses.some(c => c.toLowerCase().includes(searchLower))
      );
      return res.json(filtered);
    }

    let query = {};
    if (q) {
      const searchRegex = new RegExp(q, 'i');
      query = {
        $or: [
          { name: searchRegex },
          { location: searchRegex },
          { courses: searchRegex }
        ]
      };
    }

    const colleges = await College.find(query);
    res.json(colleges);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching colleges', error: error.message });
  }
};

// Create a college (Admin)
exports.createCollege = async (req, res) => {
  try {
    const { name, courses, location, description, website, phone, email, image, coordinates } = req.body;

    if (process.env.USE_MOCK_DB === 'true') {
      const newMockCol = {
        _id: `mock-college-${Date.now()}`,
        name,
        courses,
        location,
        description,
        website,
        phone,
        email,
        image,
        coordinates
      };
      mockColleges.push(newMockCol);
      return res.status(201).json(newMockCol);
    }
    
    const newCollege = new College({
      name,
      courses,
      location,
      description,
      website,
      phone,
      email,
      image,
      coordinates
    });

    const savedCollege = await newCollege.save();
    res.status(201).json(savedCollege);
  } catch (error) {
    res.status(500).json({ message: 'Server error creating college', error: error.message });
  }
};
