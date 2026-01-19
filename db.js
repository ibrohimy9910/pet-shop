// ===== MOCK DATA =====
const PRODUCTS_DATA = [
    { id: 1, name: "Whiskas tovuq go'shtli, jele, 85g", category: "cats", price: 6000, oldPrice: 8000, rating: 4.9, image: "https://images.unsplash.com/photo-1589924691106-073b138652d8?auto=format&fit=crop&q=80&w=400" },
    { id: 2, name: "Pedigree mol go'shtli, sousda, 100g", category: "dogs", price: 7000, oldPrice: 9000, rating: 4.8, image: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&q=80&w=400" },
    { id: 3, name: "Qushlar uchun ozuqa 'Rio', 500g", category: "birds", price: 35000, oldPrice: 42000, rating: 4.7, image: "https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&q=80&w=400" },
    { id: 4, name: "Akvarium baliqlari uchun ozuqa", category: "fish", price: 15000, oldPrice: null, rating: 4.5, image: "https://images.unsplash.com/photo-1520990269108-4f2d8b9a6de0?auto=format&fit=crop&q=80&w=400" },
    { id: 5, name: "Royal Canin Kittens, 2kg", category: "cats", price: 450000, oldPrice: 520000, rating: 5.0, image: "https://images.unsplash.com/photo-1611915387288-fd8d2f5f928b?auto=format&fit=crop&q=80&w=400" },
    { id: 6, name: "Simba itlar uchun konserv, 400g", category: "dogs", price: 25000, oldPrice: 30000, rating: 4.6, image: "https://images.unsplash.com/photo-1623387641168-d9803ddd3f35?auto=format&fit=crop&q=80&w=400" },
    { id: 7, name: "Hamsterlar uchun g'ildirak", category: "rodents", price: 45000, oldPrice: null, rating: 4.9, image: "https://images.unsplash.com/photo-1425082661705-1834bfd09dca?auto=format&fit=crop&q=80&w=400" },
    { id: 8, name: "Qafas qushlar uchun, metal", category: "birds", price: 150000, oldPrice: 180000, rating: 4.8, image: "https://images.unsplash.com/photo-1535083783855-76ae62b2914e?auto=format&fit=crop&q=80&w=400" },
    { id: 9, name: "Mushuklar uchun o'yinchoq sichqon", category: "cats", price: 12000, oldPrice: 15000, rating: 4.4, image: "https://images.unsplash.com/photo-1545249390-6bdfa2860d26?auto=format&fit=crop&q=80&w=400" },
    { id: 10, name: "It bo'yinbog'i (Oshlejnik)", category: "dogs", price: 65000, oldPrice: null, rating: 4.7, image: "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&q=80&w=400" }
];

// Add more generated products
const extraCategories = ['food', 'hygiene', 'toys', 'toilet', 'grooming', 'bags', 'beds', 'bowls', 'collar', 'scratch', 'vet', 'other'];

for (let i = 0; i < 100; i++) {
    const mainTypes = ['cats', 'dogs', 'birds', 'fish', 'rodents'];
    const allTypes = [...mainTypes, ...extraCategories];

    const type = allTypes[Math.floor(Math.random() * allTypes.length)];
    const expressions = {
        cats: "Mushuklar uchun aksessuar",
        dogs: "Itlar uchun anjom",
        birds: "Qushlar uchun buyum",
        fish: "Baliqlar uchun uskuna",
        rodents: "Kemiruvchilar uchun",
        food: "To'yumli hayvonlar ozuqasi",
        hygiene: "Gigiyena vositasi",
        toys: "Qiziqarli o'yinchoq",
        toilet: "Tualet to'ldirgichi",
        grooming: "Gruming to'plami",
        bags: "Tashish uchun sumka",
        beds: "Yumshoq yotoq joyi",
        bowls: "Idish-tovoq to'plami",
        collar: "Sifatli bo'yinbog'",
        scratch: "Tirnalgich (Kogtetochka)",
        vet: "Vitaminlar va dori-darmon",
        other: "Boshqa turdagi mahsulot"
    };

    // Category-specific image pools for variety
    const imagesByCategory = {
        cats: [
            'https://images.unsplash.com/photo-1545249390-6bdfa2860d26?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1589924691106-073b138652d8?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1611915387288-fd8d2f5f928b?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1548247416-ec66f4900b2e?auto=format&fit=crop&q=80&w=400'
        ],
        dogs: [
            'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1623387641168-d9803ddd3f35?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1534361960057-19889db9621e?auto=format&fit=crop&q=80&w=400'
        ],
        birds: [
            'https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1535083783855-76ae62b2914e?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1522850949506-58555ed7f748?auto=format&fit=crop&q=80&w=400'
        ],
        fish: [
            'https://images.unsplash.com/photo-1520990269108-4f2d8b9a6de0?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1544551763-77ef2d0ca006?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1524704654690-b56c05c78a00?auto=format&fit=crop&q=80&w=400'
        ],
        rodents: [
            'https://images.unsplash.com/photo-1425082661705-1834bfd09dca?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1548761208-b7896ad6de88?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1452857297128-d9c29adba80b?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1584573781889-7ea5c165c1c9?auto=format&fit=crop&q=80&w=400'
        ],
        food: [
            'https://images.unsplash.com/photo-1589924691106-073b138652d8?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1611915387288-fd8d2f5f928b?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1623387641168-d9803ddd3f35?auto=format&fit=crop&q=80&w=400'
        ],
        hygiene: [
            'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1608848461950-0fe51dfc41cb?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=400'
        ],
        toys: [
            'https://images.unsplash.com/photo-1576084445210-75373a71b782?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1545249390-6bdfa2860d26?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1548247416-ec66f4900b2e?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1534361960057-19889db9621e?auto=format&fit=crop&q=80&w=400'
        ],
        toilet: [
            'https://images.unsplash.com/photo-1628151015629-3a78bc57d079?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1591696331111-ef9586a5b17a?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1548247416-ec66f4900b2e?auto=format&fit=crop&q=80&w=400'
        ],
        grooming: [
            'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1560807707-8cc77767d783?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1616401784845-180882ba9ba8?auto=format&fit=crop&q=80&w=400'
        ],
        bags: [
            'https://images.unsplash.com/photo-1591393223703-56fe1347bb62?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1553736026-f0b3a5d0f7c6?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1584573781889-7ea5c165c1c9?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1548761208-b7896ad6de88?auto=format&fit=crop&q=80&w=400'
        ],
        beds: [
            'https://images.unsplash.com/photo-1591735156653-94624ec36bc2?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1545249390-6bdfa2860d26?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1548247416-ec66f4900b2e?auto=format&fit=crop&q=80&w=400'
        ],
        bowls: [
            'https://images.unsplash.com/photo-1553736026-ff14d1f8d7b9?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1589924691106-073b138652d8?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1623387641168-d9803ddd3f35?auto=format&fit=crop&q=80&w=400'
        ],
        collar: [
            'https://images.unsplash.com/photo-1601758124510-52d02ddb7cbd?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1534361960057-19889db9621e?auto=format&fit=crop&q=80&w=400'
        ],
        scratch: [
            'https://images.unsplash.com/photo-1548247416-ec66f4900b2e?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1545249390-6bdfa2860d26?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1589924691106-073b138652d8?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=400'
        ],
        vet: [
            'https://images.unsplash.com/photo-1628131338278-5a09ef4a2467?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=400'
        ],
        other: [
            'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1589924691106-073b138652d8?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&q=80&w=400',
            'https://images.unsplash.com/photo-1545249390-6bdfa2860d26?auto=format&fit=crop&q=80&w=400'
        ]
    };

    // Select random image from category pool
    const categoryImages = imagesByCategory[type] || imagesByCategory.other;
    const randomImage = categoryImages[Math.floor(Math.random() * categoryImages.length)];

    PRODUCTS_DATA.push({
        id: i + 11,
        name: `${expressions[type]}`,
        category: type,
        price: Math.floor(Math.random() * 500000) + 10000,
        oldPrice: Math.random() > 0.5 ? Math.floor(Math.random() * 600000) + 20000 : null,
        rating: (Math.random() * 2 + 3).toFixed(1),
        image: randomImage
    });
}
