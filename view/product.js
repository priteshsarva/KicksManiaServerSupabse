import { log } from "console";
import { DB } from "../connect.js";
import express from "express";
const product = express()

// Import necessary modules
// import { promisify } from 'util';

// Promisify DB methods for easier async/await usage
// DB.run = promisify(DB.run);
// DB.get = promisify(DB.get);

const sizeMap = {
    "36": ["36", "36-4.5", "36-m4", "36-4", "36-3.5", "UK 4/EURO 36", "UK4.5/EURO 36", "UK 4 / EURO 36", "UK-4 EUR-36", "UK-3.5 EUR-36", "UK-3 EUR-36", "UK-4.5 EUR-36.5", "4.5", "Euro-36 UK-4", "Uk 4/Euro 36", "4/ Euro 36", "36/4.5", "36/4", "36/4 5", "M4", "Euro 36", "36 4.5", "36-UK4", "36 UK 4", "UK 4", "U.K-3.5 Euro-36", "U.K-3 Euro-36", "EURO 36", "40 - 6", "Euro 40- Uk 6", "36-37"],
    "37": ["37", "37-5", "37-m4", "37-4", "UK 4/EURO 37", "UK5/EURO 37", "UK 4 / EURO 37", "UK-4 EUR-37", "UK-5 EUR-37.5", "UK-4.5 EUR-37.5", "5", "Euro-37 UK-4", "Uk 4/Euro 37", "4/ Euro 37", "37/5", "37/4", "37/4 5", "M4", "Euro 37", "37 5", "37-UK4", "37 UK 4", "UK 4", "U.K-4 Euro-37", "EURO 37", "37-38"],
    "38": ["38", "38-5.5", "38-m5", "38-5", "UK 5/EURO 38", "UK5.5/EURO 38", "UK 5 / EURO 38", "UK-5 EUR-38", "UK-5.5 EUR-38.5", "UK-6 EUR-38.5", "5.5", "Euro-38 UK-5", "Uk 5/Euro 38", "5/ Euro 38", "38/5.5", "38/5", "38/5 5", "M5", "Euro 38", "38 5.5", "38-UK5", "38 UK 5", "UK 5", "U.K-5 Euro-38", "U.K-5.5 Euro-39", "EURO 38", "38-39"],
    "39": ["39", "39-6.5", "39-m6", "39-6", "UK 6/EURO 39", "UK6.5/EURO 39", "UK 6 / EURO 39", "UK-6 EUR-39", "UK-6.5 EUR-39.5", "UK-7 EUR-39.5", "6.5", "Euro-39 UK-6", "Uk 6/Euro 39", "6/ Euro 39", "39/6.5", "39/6", "39/6 5", "M6", "Euro 39", "39 6.5", "39-UK6", "39 UK 6", "UK 6", "U.K-6 Euro-39", "EURO 39", "39-40"],
    "40": ["40", "40-6.5", "40-m6", "40-6", "40-7.5", "UK 6/EURO 40", "UK6.5/EURO 40", "UK 7/EURO 40", "UK7.5/EURO 40", "UK 6 / EURO 40", "UK-6 EUR-40", "UK-7 EUR-40", "UK-6.5 EUR-40.5", "UK-7.5 EUR-40.5", "UK-8 EUR-40.5", "6.5", "7.5", "Euro-40 UK-6", "Euro-40 UK-7", "Uk 6/Euro 40", "Uk 7/Euro 40", "6/ Euro 40", "7/ Euro 40", "40/6.5", "40/6", "40/6 5", "40/7.5", "40/7", "M6", "M7", "Euro 40", "40 6.5", "40 7.5", "40-UK6", "40 UK 6", "40-UK7", "40 UK 7", "UK 6", "UK 7", "UK 6|Euro 40", "UK 6.5|EURO 40", "UK 7|EURO 40", "U.K-6 Euro-40", "UK-6 EURO-40", "EURO 40", "40 - 6", "Euro 40- Uk 6", "40-41"],
    "41": ["41", "41-7.5", "41-m7", "41-7", "41-8.5", "UK 7/EURO 41", "UK7.5/EURO 41", "UK 8/EURO 41", "UK8.5/EURO 41", "UK 7 / EURO 41", "UK-7 EUR-41", "UK-8 EUR-41", "UK-7.5 EUR-41.5", "UK-8.5 EUR-41.5", "UK-9 EUR-41.5", "7.5", "8.5", "Euro-41 UK-7", "Euro-41 UK-8", "Uk 7/Euro 41", "Uk 8/Euro 41", "7/ Euro 41", "8/ Euro 41", "41/7.5", "41/7", "41/7 5", "41/8.5", "41/8", "M7", "M8", "Euro 41", "41 7.5", "41 8.5", "41-UK7", "41 UK 7", "41-UK8", "41 UK 8", "UK 7", "UK 8", "UK 7|EURO 41", "UK 7.5|EURO 41", "UK 8|EURO 41", "U.K-7 Euro-41", "UK-7 EURO-41", "EURO 41", "41 - 7", "Euro 41- Uk 7", "41-42"],
    "42": ["42", "42-9.5", "42-m9", "42-9", "42-8", "42-7.5", "UK 9/EURO 42", "UK9.5/EURO 42", "UK 8/EURO 42", "UK8.5/EURO 42", "UK 7.5/EURO 42", "UK 9 / EURO 42", "UK-9 EUR-42", "UK-8 EUR-42", "UK-7.5 EUR-42", "UK-9.5 EUR-42.5", "UK-8.5 EUR-42.5", "UK-10 EUR-42.5", "9.5", "8.5", "7.5", "Euro-42 UK-9", "Euro-42 UK-8", "Euro-42.5 UK-8", "Euro-42. UK-7.5", "Uk 9/Euro 42", "Uk 8/Euro 42", "9/ Euro 42", "8/ Euro 42", "42/9.5", "42/9", "42/9 5", "42/8.5", "42/8", "42/7.5", "M9", "M8", "Euro 42", "42 9.5", "42 8.5", "42 7.5", "42-UK9", "42 UK 9", "42-UK8", "42 UK 8", "UK 9", "UK 8", "UK 9|EURO 42", "UK 9.5|EURO 42", "UK 8|EURO 42", "UK 8.5|EURO 42", "U.K-9 Euro-42", "UK-9 EURO-42", "EURO 42", "42 - 9", "Euro 42-UK 8", "Euro 42-UK 7.5", "42-43"],
    "43": ["43", "43-10.5", "43-m10", "43-10", "43-8.5", "43-9", "UK 10/EURO 43", "UK10.5/EURO 43", "UK 9/EURO 43", "UK9.5/EURO 43", "UK 8.5/EURO 43", "UK 10 / EURO 43", "UK-10 EUR-43", "UK-9 EUR-43", "UK-8.5 EUR-43", "UK-10.5 EUR-43.5", "UK-9.5 EUR-43.5", "UK-11 EUR-43.5", "10.5", "9.5", "8.5", "Euro-43 UK-10", "Euro-43 UK-9", "Euro-43. Uk-8.5", "Uk 10/Euro 43", "Uk 9/Euro 43", "10/ Euro 43", "9/ Euro 43", "43/10.5", "43/10", "43/10 5", "43/9.5", "43/9", "43/8.5", "M10", "M9", "Euro 43", "43 10.5", "43 9.5", "43 8.5", "43-UK10", "43 UK 10", "43-UK9", "43 UK 9", "UK 10", "UK 9", "UK 10|EURO 43", "UK 10.5|EURO 43", "UK 9|EURO 43", "UK 9.5|EURO 43", "U.K-10 Euro-43", "UK-10 EURO-43", "EURO 43", "43 - 10", "Euro 43-UK 9", "Euro 43-UK 8.5", "43-44", "UK 9/ EURO 43"],
    "44": ["44", "44-11.5", "44-m11", "44-11", "44-9.5", "44-10", "UK 11/EURO 44", "UK11.5/EURO 44", "UK 10/EURO 44", "UK10.5/EURO 44", "UK 9.5/EURO 44", "UK 9/EURO 44", "UK 11 / EURO 44", "UK-11 EUR-44", "UK-10 EUR-44", "UK-9.5 EUR-44", "UK-9 EUR-44", "UK-11.5 EUR-44.5", "UK-10.5 EUR-44.5", "UK-12 EUR-44.5", "11.5", "10.5", "9.5", "Euro-44 UK-11", "Euro-44 UK-10", "Euro-44. Uk-9", "Euro-44. Uk-9.5", "Uk 11/Euro 44", "Uk 10/Euro 44", "11/ Euro 44", "10/ Euro 44", "44/11.5", "44/11", "44/11 5", "44/10.5", "44/10", "44/9.5", "M11", "M10", "Euro 44", "44 11.5", "44 10.5", "44 9.5", "44-UK11", "44 UK 11", "44-UK10", "44 UK 10", "UK 11", "UK 10", "UK 11|EURO 44", "UK 11.5|EURO 44", "UK 10|EURO 44", "UK 10.5|EURO 44", "U.K-11 Euro-44", "UK-11 EURO-44", "EURO 44", "44 - 11", "Euro 44-UK 10", "Euro 44-UK 9.5", "44-45", "UK 10 /EURO 44", "44/9"],
    "45": ["45", "45-12.5", "45-m12", "45-12", "45-10.5", "45-11", "UK 12/EURO 45", "UK12.5/EURO 45", "UK 11/EURO 45", "UK11.5/EURO 45", "UK 10.5/EURO 45", "UK 10/EURO 45", "UK 12 / EURO 45", "UK-12 EUR-45", "UK-11 EUR-45", "UK-10.5 EUR-45", "UK-10 EUR-45", "UK-12.5 EUR-45.5", "UK-11.5 EUR-45.5", "UK-13 EUR-45.5", "12.5", "11.5", "10.5", "Euro-45 UK-12", "Euro-45 UK-11", "Euro-45. Uk-10", "Euro-45. Uk-10.5", "Uk 12/Euro 45", "Uk 11/Euro 45", "12/ Euro 45", "11/ Euro 45", "45/12.5", "45/12", "45/12 5", "45/11.5", "45/11", "45/10.5", "M12", "M11", "Euro 45", "45 12.5", "45 11.5", "45 10.5", "45-UK12", "45 UK 12", "45-UK11", "45 UK 11", "UK 12", "UK 11", "UK 12|EURO 45", "UK 12.5|EURO 45", "UK 11|EURO 45", "UK 11.5|EURO 45", "U.K-12 Euro-45", "UK-12 EURO-45", "EURO 45", "45 - 12", "Euro 45-UK 11", "Euro 45-UK 10.5", "45-46"],
    "46": ["46", "46-13.5", "46-m13", "46-13", "46-11", "46-12", "UK 13/EURO 46", "UK13.5/EURO 46", "UK 12/EURO 46", "UK12.5/EURO 46", "UK 11/EURO 46", "UK 10.5/EURO 46", "UK 13 / EURO 46", "UK-13 EUR-46", "UK-12 EUR-46", "UK-11 EUR-46", "UK-10.5 EUR-46", "UK-13.5 EUR-46.5", "UK-12.5 EUR-46.5", "UK-14 EUR-46.5", "13.5", "12.5", "11", "Euro-46 UK-13", "Euro-46 UK-12", "Euro-46. Uk-11", "Uk 13/Euro 46", "Uk 12/Euro 46", "13/ Euro 46", "12/ Euro 46", "46/13.5", "46/13", "46/13 5", "46/12.5", "46/12", "46/11", "M13", "M12", "Euro 46", "46 13.5", "46 12.5", "46 11", "46-UK13", "46 UK 13", "46-UK12", "46 UK 12", "46-UK 12", "UK 13", "UK 12", "UK 11", "UK 13|EURO 46", "UK 13.5|EURO 46", "UK 12|EURO 46", "UK 12.5|EURO 46", "U.K-13 Euro-46", "UK-13 EURO-46", "EURO 46", "46 - 13", "Euro 46-UK 12", "46-47"],
    "47": ["47", "47-14.5", "47-m14", "47-14", "47/12", "UK 14/EURO 47", "UK14.5/EURO 47", "UK 12/EURO 47", "UK12.5/EURO 47", "UK 14 / EURO 47", "UK-14 EUR-47", "UK-12 EUR-47", "UK-14.5 EUR-47.5", "UK-12.5 EUR-47.5", "UK-15 EUR-47.5", "14.5", "12.5", "Euro-47 UK-14", "Euro-47 UK-12", "Uk 14/Euro 47", "Uk 12/Euro 47", "14/ Euro 47", "12/ Euro 47", "47/14.5", "47/14", "47/14 5", "47/12.5", "47/12", "M14", "M12", "Euro 47", "47 14.5", "47 12.5", "47-UK14", "47 UK 14", "47-UK12", "47 UK 12", "UK 14", "UK 12", "UK 14|EURO 47", "UK 14.5|EURO 47", "UK 12|EURO 47", "UK 12.5|EURO 47", "U.K-14 Euro-47", "UK-14 EURO-47", "EURO 47", "47 - 14", "47-48"],
    "48": ["48", "48-15.5", "48-m15", "48-15", "UK 15/EURO 48", "UK15.5/EURO 48", "UK 15 / EURO 48", "UK-15 EUR-48", "UK-15.5 EUR-48.5", "UK-16 EUR-48.5", "15.5", "Euro-48 UK-15", "Uk 15/Euro 48", "15/ Euro 48", "48/15.5", "48/15", "48/15 5", "M15", "Euro 48", "48 15.5", "48-UK15", "48 UK 15", "UK 15", "UK 15|EURO 48", "UK 15.5|EURO 48", "U.K-15 Euro-48", "UK-15 EURO-48", "EURO 48", "48 - 15", "48-49"]
};


const categories = {
    "Men's Shoe": [
        "MENS+SHOES", "EID SALE", "Exclusive Offer", "Diwali Dhamaka Sale", "Winter+Dhamaka+Sale",
        "Men's Kick", "Diwali Special Sale", "PREMIUM SHOES", "Biggest Sale", "Diwali sale shoes",
        "End Of Season Sale", "Shoes", "Diwali Offer 2022", "Men's shoes", "shoes+for+men",
        "Shoe for men", "Biggest sale 2025", "DIWALI SALE", "Shoes for Men", "MENS SHOES",
        "DIWALI+SALE+", "Men’s Shoes", "Bumper Sale", "Diwali Sale", "Mens+Shoes",
        "Mega Sale", "Mens's Sneakers", "Men Shoes", "Sale Product", "Slides-Crocs",
        "Sale Products", "MEN’S SHOES", "SPECIAL SALE", "Men’s Footwear", "sell+itam",
        "DIWALI+MEN+", "Sale", "Onitsuka+Tiger+Models", "MENS KICKS", "Sale Article"
    ],
    "Slides/Crocs": [
        "FLIPFLOP", "Flipflops/Crocs", "Flip+flops", "Flip-Flop", "Foam&Slide&Crocs",
        "Crocs+", "CROCS+SLIDE", "slide+", "crocs+%2B+slide+", "Crocs", "crocs+%2B+slide",
        "Flip-flops & Slides", "Birkenstock slide", "Slides+", "crocs", "FLIP/FLOPS",
        "Flip-flop", "Flipflops", "FLIP FLOP / SANDALS", "Flip Flops", "FlipFlop & CLOG",
        "flip flops", "Flip Flops & Crocs"
    ],
    "Women's Shoe": [
        "WOMANS+SHOES", "Women Sports Shoes", "Women's Kick", "womens", "Ladies Shoes",
        "Women's Shoes", "shoes+for+women", "shoes+for+girls", "Shoe for girls", "PREMIUM+HEELS",
        "Shoes For Her", "Womans shoes", "women shoes", "Womens+Shoes", "women%27s+%26+men%27s+",
        "Womens's Sneakers", "WOMEN’S SHOES", "Women’s Shoes", "Women’s Footwear", "WOMENS SHOES",
        "DIWALI+WOMEN+SELL", "Ladies+Shoes", "womens Kicks"
    ],
    "UA Quality": [
        "UA+QUALITY+SHOE", "UA QUALITY SHOES", "Men Sports Shoes", "wall+Clock",
        "UA+Quality+Shoes", "Premium Shoes", "UA Quality", "Bottle", "Premium Shoe",
        "UA+Models", "UA+QUALITY+SHOES", "Ua Quality", "Premium Article", "Premium kicks"
    ],
    // "Nill": [
    //     "Casual Shoes", "KeyChain", "BAG PACK", "Hoodie Unisex", "50% Off", "Lace", 
    //     "Bags", "Hand bags", "Jackets", "FORMAL", "LOFFER", "mojdi", "long+boots", 
    //     "SANDAL", "SPORTS", "Belt+", "Wallet+", "Sport Jersey", "Loafer/Formal Shoes", 
    //     "Yeezy Foam Runner", "SALE % SALE % SALE", "T-Shirts", "Travelling Bags", "Wallet", 
    //     "Belts", "Hoodies", "Clothing", "SALE", "Mens Accessories", "Mens Watch", "Cap", 
    //     "Accessories", "Stoles"
    // ],
    "Formal": [
        "Loafers Or Formals", "Formals", "Party Wear Shoes"
    ]
};


// ---- GET ALL PRODUCTS (no pagination) ----
product.get('/allresults', async (req, res) => {
    try {
        const { data, error } = await DB
            .from('products')
            .select('*')
            .order('productdatecreation', { ascending: false });

        if (error) throw error;
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

product.get('/all', async (req, res) => {
    try {
        const limit = parseInt(req.query.result) || 60;
        const page = parseInt(req.query.page) || 1;
        const from = (page - 1) * limit;
        const to = from + limit - 1;

        const { data: rows, error } = await DB
            .from('products')
            .select('*')
            .neq('sizename', '[]')
            .order('productdatecreation', { ascending: false })
            .range(from, to);

        if (error) {
            throw error;
        }

        res.json({
            currentPage: page,
            limit,
            totalItems: rows.length,
            results: rows
        });

    } catch (err) {
        console.error("Error fetching /all:", err.message);
        res.status(500).json({ code: '500', status: err.message });
    }
});


product.get('/search', async (req, res) => {
    try {
        const { q = '', brand, size, category } = req.query;
        const limit = parseInt(req.query.result) || 20;
        const page = parseInt(req.query.page) || 1;
        const offset = (page - 1) * limit;

        let query = DB.from('products').select('*').neq('sizename', '[]');

        // Handle search query
        if (q) {
            query = query.ilike('productname', `%${q.toLowerCase()}%`);
        }

        // Handle brand
        if (brand) {
            query = query.ilike('productbrand', brand.toLowerCase());
        }

        // Handle size
        if (size) {
            const normalizedSize = size.trim().toLowerCase();
            const matchedSizeKey = Object.keys(sizeMap).find((key) =>
                sizeMap[key].some((variant) => variant.toLowerCase() === normalizedSize)
            );

            if (matchedSizeKey) {
                const variants = sizeMap[matchedSizeKey];
                query = query.or(
                    variants.map(v => `sizename.ilike.%${v}%`).join(',')
                );
            } else {
                query = query.ilike('sizename', `%${size}%`);
            }
        }

        // Handle category
        if (category) {
            const normalizedCategory = category.trim().toLowerCase();
            const matchedCatKey = Object.keys(categories).find((key) =>
                categories[key].some((variant) => variant.toLowerCase() === normalizedCategory)
            );

            if (matchedCatKey) {
                const variants = categories[matchedCatKey];
                query = query.or(
                    variants.map(v => `catname.ilike.${v}`).join(',')
                );
            } else {
                query = query.ilike('catname', `${category.toLowerCase()}`);
            }
        }

        // Order by creation date
        query = query.order('productdatecreation', { ascending: false });

        // Fetch total count first
        const { data: allRows, error: fetchError } = await query;
        if (fetchError) throw fetchError;

        const totalCount = allRows.length;
        const totalPages = Math.ceil(totalCount / limit);
        const paginatedRows = allRows.slice(offset, offset + limit);

        res.json({
            currentPage: page,
            limit,
            totalPages,
            totalCount,
            results: paginatedRows
        });

    } catch (err) {
        console.error("Error in /search:", err.message);
        res.status(500).json({ status: 500, message: err.message });
    }
});


product.get('/firstdata', async (req, res) => {
    try {
        const categories = [
            "Men's Shoe",
            "Slides/Crocs",
            "Women's Shoe",
            "UA Quality",
            "Formal"
        ];

        const itemsPerCategory = 5;
        const allResults = [];

        for (const category of categories) {
            const { data: rows, error } = await DB
                .from('products')
                .select('*')
                .neq('sizename', '[]')
                .ilike('catname', `%${category.toLowerCase()}%`)
                .order('productdatecreation', { ascending: false })
                .limit(itemsPerCategory);

            if (error) {
                console.error(`Error fetching category ${category}:`, error.message);
                continue; // skip this category but continue others
            }

            allResults.push(...rows);
        }

        res.json({
            totalCount: allResults.length,
            results: allResults
        });

    } catch (err) {
        console.error("Error in /firstdata:", err.message);
        res.status(500).json({ error: err.message });
    }
});


product.get('/check-old-sizes', async (req, res) => {
    try {
        const now = Date.now();
        const cutoff = now - 48 * 60 * 60 * 1000; // 48 hours ago

        console.log('Now:', new Date(now).toISOString());
        console.log('Cutoff:', new Date(cutoff).toISOString());

        // Fetch products where sizename is not empty and last updated is older than cutoff
        const { data: staleProducts, error } = await DB
            .from('products')
            .select('*')
            .neq('sizename', '[]')
            .lt('productlastupdated', cutoff);

        if (error) {
            console.error('Supabase fetch error:', error.message);
            return res.status(500).json({ error: error.message });
        }

        if (!staleProducts || staleProducts.length === 0) {
            return res.status(204).json({ message: "No outdated products found" });
        }

        return res.status(200).json({
            message: "Outdated products found",
            count: staleProducts.length,
            data: staleProducts
        });

    } catch (err) {
        console.error('Server error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

product.get('/update-stale-sizes', async (req, res) => {
    try {
        const now = Date.now();
        const cutoff = now - 48 * 60 * 60 * 1000; // 48 hours ago

        console.log('Now:', new Date(now).toISOString());
        console.log('Cutoff:', new Date(cutoff).toISOString());

        // 1️⃣ Fetch all products
        const { data: products, error: fetchError } = await DB
            .from('products')
            .select('productid, productlastupdated');

        if (fetchError) {
            console.error('Supabase fetch error:', fetchError.message);
            return res.status(500).json({ error: fetchError.message });
        }

        console.log(`Fetched ${products.length} products`);

        // 2️⃣ Identify stale products
        const staleProducts = products.filter(prod => {
            let lastUpdated = prod.productlastupdated;

            if (typeof lastUpdated === 'string') lastUpdated = parseInt(lastUpdated);

            if (isNaN(lastUpdated)) {
                console.warn(`Invalid lastUpdated for product ${prod.productid}: ${prod.productlastupdated}`);
                return false;
            }

            return lastUpdated < cutoff;
        });

        if (staleProducts.length === 0) {
            return res.status(200).json({ message: 'No outdated products found.' });
        }

        console.log(`Found ${staleProducts.length} stale products`);

        // 3️⃣ Update stale products in parallel
        const updates = staleProducts.map(prod =>
            DB
                .from('products')
                .update({ sizename: '[]', productlastupdated: now })
                .eq('productid', prod.productid)
        );

        const updateResults = await Promise.all(updates);

        const updatedCount = updateResults.reduce((count, result) => {
            if (result.error) {
                console.error(`Error updating product ${result.data?.productid}:`, result.error.message);
                return count;
            }
            return count + 1;
        }, 0);

        res.status(200).json({
            message: 'Update completed',
            updatedCount,
            totalStale: staleProducts.length,
            staleIds: staleProducts.map(p => p.productid)
        });

    } catch (err) {
        console.error('Server error:', err.message);
        res.status(500).json({ error: err.message });
    }
});


product.get('/results', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;   // default page 1
        const limit = parseInt(req.query.limit) || 20; // default 20 items per page

        if (page <= 0 || limit <= 0) {
            return res.status(400).json({ error: "Invalid page or limit parameter" });
        }

        const from = (page - 1) * limit;
        const to = page * limit - 1;

        // Fetch products from Supabase
        const { data: products, error, count } = await DB
            .from('products')                  // lowercase table
            .select('*', { count: 'exact' })   // get total count
            .neq('sizename', '[]')             // only products with sizes
            .order('productdatecreation', { ascending: false }) // newest first
            .range(from, to);                  // pagination

        if (error) {
            console.error("Supabase error:", error.message);
            return res.status(500).json({ error: error.message });
        }

        const totalPage = Math.ceil((count || 0) / limit);

        res.json({
            page,
            limit,
            totalPage,
            totalItems: count || 0,
            results: products,
        });

    } catch (err) {
        console.error("Server error:", err.message);
        res.status(500).json({ error: err.message });
    }
});


product.get('/:id', async (req, res) => {
    try {
        const productId = parseInt(req.params.id);

        if (isNaN(productId)) {
            return res.status(400).json({ error: "Invalid product ID" });
        }

        // Fetch the product by ID
        const { data: product, error } = await DB
            .from('products')          // lowercase table
            .select('*')
            .eq('productid', productId) // lowercase column
            .neq('sizename', '[]');    // only products with sizes, if needed

        if (error) {
            console.error("Supabase error:", error.message);
            return res.status(500).json({ error: error.message });
        }

        if (!product || product.length === 0) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json({ results: product });

    } catch (err) {
        console.error("Server error:", err.message);
        res.status(500).json({ error: err.message });
    }
});


product.get('/total-pages', async (req, res) => {
    try {
        const limit = parseInt(req.query.result) || 20;

        if (isNaN(limit) || limit <= 0) {
            return res.status(400).json({ error: "Invalid result (limit) parameter" });
        }

        // Count products where sizeName is not empty
        const { count, error } = await DB
            .from('products')
            .select('productid', { count: 'exact', head: true })
            .neq('sizename', '[]'); // only products with sizes

        if (error) {
            console.error("Supabase error:", error.message);
            return res.status(500).json({ error: error.message });
        }

        const totalPages = Math.ceil(count / limit);

        res.json({
            totalCount: count,
            totalPages,
            resultPerPage: limit
        });

    } catch (err) {
        console.error("Server error:", err.message);
        res.status(500).json({ error: err.message });
    }
});


// ------------------- ADD PRODUCT -------------------
product.post('/add', async (req, res) => {
    try {
        const data = req.body;

        // 1️⃣ Handle sizes
        let sizeIds = [];
        if (data.sizeName) {
            const sizes = Array.isArray(data.sizeName) ? data.sizeName : [data.sizeName];
            for (const size of sizes) {
                const { data: sizeRow, error } = await DB
                    .from('sizes')
                    .upsert({ sizename: size }, { onConflict: 'sizename', returning: 'representation' })
                    .select('sizeid');

                if (error) console.error('Error upserting size:', error.message);

                if (sizeRow && sizeRow.length > 0) {
                    sizeIds.push(sizeRow[0].sizeid);
                }
            }
        }

        // 2️⃣ Handle category
        let catId;
        if (data.catName) {
            const { data: catRow, error } = await DB
                .from('categories')
                .upsert({ catname: data.catName }, { onConflict: 'catname', returning: 'representation' })
                .select('catid');

            if (error) console.error('Error upserting category:', error.message);

            if (catRow && catRow.length > 0) {
                catId = catRow[0].catid;
            }
        }


        // 3️⃣ Handle brand
        let brandId;
        if (data.productBrand) {
            const { data: brandRow, error } = await DB
                .from('brand')
                .upsert({ brandname: data.productBrand }, { onConflict: 'brandname', returning: 'representation' })
                .select('brandid');

            if (error) console.error('Error upserting brand:', error.message);

            if (brandRow && brandRow.length > 0) {
                brandId = brandRow[0].brandid;
            } else {
                // fallback if upsert didn't return
                const { data: fetchedRow } = await DB
                    .from('brand')
                    .select('brandid')
                    .eq('brandname', data.productBrand)
                    .limit(1);

                if (fetchedRow && fetchedRow.length > 0) {
                    brandId = fetchedRow[0].brandid;
                }
            }
        }


        // 4️⃣ Insert Product
        const productPayload = {
            productname: data.productName,
            productprice: data.productPrice,
            productpricewithoutdiscount: data.productPriceWithoutDiscount,
            productoriginalprice: data.productOriginalPrice,
            productfetchedfrom: data.productFetchedFrom,
            producturl: data.productUrl,
            featuredimg: data.featuredimg,
            imageurl: Array.isArray(data.imageUrl) ? JSON.stringify(data.imageUrl) : data.imageUrl,
            productshortdescription: data.productShortDescription,
            productdescription: data.productDescription,
            productbrand: data.productBrand,
            sizename: Array.isArray(data.sizeName) ? JSON.stringify(data.sizeName) : data.sizeName,
            catname: data.catName,
        };

        const { data: productRow, error: prodError } = await DB
            .from('products')
            .insert(productPayload)
            .select('productid')
            .single();

        if (prodError) throw prodError;
        const newProductId = productRow.productid;

        // 5️⃣ Product-Categories
        if (catId) {
            await DB.from('ProductCategories').insert({ ProductId: newProductId, CategoryId: catId });
        }

        // 6️⃣ Product-Sizes
        for (const sizeId of sizeIds) {
            await DB.from('ProductSizes').insert({ ProductId: newProductId, SizeId: sizeId });
        }

        // 7️⃣ Product-Brand
        if (brandId) {
            await DB.from('ProductBrand').insert({ ProductId: newProductId, BrandId: brandId });
        }

        res.status(201).json({ status: 201, message: `Product added with id: ${newProductId}` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ status: 500, message: err.message });
    }
});

// ------------------- UPDATE PRODUCT -------------------
product.post('/update', async (req, res) => {
    try {
        const { productId, ...updates } = req.body;
        updates.productlastupdated = new Date().toISOString();

        const { error } = await DB.from('products').update(updates).eq('productid', productId);
        if (error) throw error;

        res.status(200).json({ status: 200, message: `Product updated with id: ${productId}` });
    } catch (err) {
        res.status(500).json({ status: 500, message: err.message });
    }
});

// ------------------- DELETE PRODUCT -------------------
product.post('/delete', async (req, res) => {
    try {
        const { productId } = req.body;
        const { error } = await DB.from('products').delete().eq('productid', productId);
        if (error) throw error;

        res.status(200).json({ status: 200, message: `Product deleted with id: ${productId}` });
    } catch (err) {
        res.status(500).json({ status: 500, message: err.message });
    }
});

export default product;