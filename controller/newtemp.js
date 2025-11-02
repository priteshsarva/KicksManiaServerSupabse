import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import * as cheerio from 'cheerio';
import { DB } from '../connect.js';
import fs from 'fs';
import path, { resolve } from 'path';
import { promisify } from 'util';
import { fileURLToPath } from 'url';
import { rejects } from 'assert';
import "dotenv/config";
import { exec } from 'child_process';
import { humanizePage, humanType } from './humanize.js';


// const baseUrls = ['https://oneshoess.cartpe.in', 'https://reseller-store.cartpe.in'];
// const baseUrls = ['https://oneshoess.cartpe.in'];


// Use the stealth plugin to avoid detection
puppeteer.use(StealthPlugin());

// Promisify DB methods for easier async/await usage
// DB.run = promisify(DB.run);
// DB.get = promisify(DB.get);

// Utility function to introduce delays
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Get the current directory name
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Function to download images
async function downloadImage(url, folderPath) {
    try {
        const response = await fetch(url);
        const buffer = await response.arrayBuffer();
        const fileName = path.basename(url);
        const filePath = path.join(folderPath, fileName);

        if (!fs.existsSync(filePath)) {
            fs.writeFileSync(filePath, Buffer.from(buffer));
            console.log(`Downloaded: ${fileName}`);
        } else {
            console.log(`File already exists: ${fileName}`);
        }

        return filePath;
    } catch (error) {
        console.error(`Error downloading image: ${url}`, error);
        return null;
    }
}

// Utility function to get the first two words of a string
function getFirstTwoWords(inputString) {
    const words = inputString.split(' ');
    return words.slice(0, 2).join(' ');
}


function gitAutoCommitAndPush() {
    const now = new Date();
    const dateTimeString = now.toISOString().replace('T', ' ').split('.')[0]; // "YYYY-MM-DD HH:mm:ss"
    const commitMessage = `DB updated on ${dateTimeString}`.replace(/"/g, '\\"');

    console.log(`📌 Commit message: "${commitMessage}"`);

    // Step 1: Stage all changes
    exec('git add .', (err) => {
        if (err) {
            console.error('❌ Error adding files:', err.message);
            return;
        }
        console.log('✅ Changes staged.');

        // Step 2: Commit with message
        exec(`git commit -m "${commitMessage}"`, (err, stdout, stderr) => {
            if (err) {
                const errorMessage = stderr || err.message;
                if (errorMessage.includes('nothing to commit')) {
                    console.log('ℹ️ No changes to commit.');
                    return;
                }
                console.error('❌ Error committing:', errorMessage);
                return;
            }
            console.log('✅ Changes committed.');

            // Step 3: Pull before pushing
            exec('git pull --rebase', (err, stdout, stderr) => {
                if (err) {
                    console.error('❌ Error pulling from remote:', stderr || err.message);
                    return;
                }
                console.log('✅ Pulled latest changes from remote.');

                // Step 4: Push to remote
                exec('git push', (err, stdout, stderr) => {
                    if (err) {
                        console.error('❌ Error pushing to remote:', stderr || err.message);
                        return;
                    }
                    console.log('✅ Changes pushed to remote repository.');
                });
            });
        });
    });
}
// Main function to fetch data
async function fetchDataa(baseUrls) {
    console.log(Date.now());
    // gitAutoCommitAndPush();

    // while (true) {
    // const browser = await puppeteerExtra.launch({
    //     //old
    //     // executablePath: '/usr/bin/chromium', // for server
    //     // executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || puppeteer.executablePath(),

    //     // headless: true, // Ensures stability in recent Puppeteer versions
    //     defaultViewport: { width: 1080, height: 800 },
    //     args: [
    //         "--no-sandbox",
    //         "--disable-setuid-sandbox",
    //         // "--single-process",
    //         "--no-zygote",
    //         "--disable-dev-shm-usage",
    //         "--disable-accelerated-2d-canvas",
    //         "--disable-gpu"
    //     ], 
    //     //new   
    //     headless: process.env.PUPPETEER_HEADLESS === 'true', // Convert string to boolean
    //     executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || puppeteer.executablePath(),
    // });

    const browser = await puppeteer.launch({
        headless: process.env.PUPPETEER_HEADLESS || 'true',
        executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || puppeteer.executablePath(),
        defaultViewport: { width: 1080, height: 800 },
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--disable-gpu',
            '--no-zygote',
            '--window-size=1080,800',
            '--start-maximized'
        ]
    });

    const page = await browser.newPage();
    // ✅ Use realistic headers
    await page.setUserAgent(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
        '(KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
    );
    await page.setExtraHTTPHeaders({
        'accept-language': 'en-US,en;q=0.9',
        'upgrade-insecure-requests': '1'
    });
    // ✅ Optional: add random delay to look human
    await new Promise(resolve => setTimeout(resolve, Math.floor(Math.random() * 2000) + 1000));

    const allproducts = [];

    // Use a for...of loop to handle asynchronous operations
    for (const url of baseUrls) {
        const fullUrl = `${url}/allcategory.html`;
        let productss = []; // Initialize productss for each URL

        try {
            // Scrape categories from the current URL
            const categories = await scrapeCategories(page, fullUrl);
            // Scrape products for each category
            productss = await scrapeProducts(page, categories, url); // Pass the base URL here
        } catch (error) {
            console.error(`Error fetching data from ${url}:`, error);
        } finally {
            // Add scraped products to the final array
            allproducts.push(...productss); // Use spread operator to flatten the array
        }
    }

    // Close the browser after scraping all URLs
    await browser.close();



    // Call the function when your task is done
    // gitAutoCommitAndPush();
    console.log("finished");
    console.log(Date.now());
    return allproducts;
    // }
}

// Function to scrape categories
async function scrapeCategories(page, fullUrl, retries = 3) {
    for (let i = 0; i < retries; i++) {
        try {
            // Navigate to the category page
            await page.goto(fullUrl, { waitUntil: 'networkidle2', timeout: 60000 });

            // Extract category data
            const categories = await page.evaluate(() => {
                const categoryElements = document.querySelectorAll('.cat-area');
                return Array.from(categoryElements).map(element => ({
                    catTitle: element.querySelector('.cat-text').innerText,
                    catimg: element.querySelector('img').src,
                    caturl: element.querySelector('a').href,
                }));
            });

            // Add categories to the database
            for (const cat of categories) {
                const { error } = await DB
                    .from('categories')
                    .upsert(
                        { catname: cat.catTitle, catimg: cat.catimg, catslug: cat.caturl },
                        { onConflict: 'catname' } // ensures no duplicates by catname
                    );

                if (error) {
                    console.error('Upsert error:', error.message);
                } else {
                    console.log(`✅ Upserted category: ${cat.catTitle}`);
                }
            }


            return categories;
        } catch (error) {
            console.error(`Attempt ${i + 1} failed:`, error.message);
            if (i === retries - 1) throw error; // Throw error if all retries fail
            await delay(5000); // Wait 5 seconds before retrying
        }
    }
}

// Function to scrape products
async function scrapeProducts(page, categories, baseUrl) {
    const products = [];

    // Loop through each category
    for (const cat of categories) {
        const catProductss = []
        const producturl = cat.caturl;
        try {
            // Navigate to the product page
            await page.goto(producturl, { waitUntil: 'networkidle2', timeout: 120000 }); // Increase timeout to 120 seconds
            await page.waitForSelector('.single-product', { timeout: 60000 }); // Increase timeout

            // Get the total number of products
            const productCount = await page.evaluate(() => {
                return document.querySelector('#total_result_cnt')?.innerText || 0;
            });
            await viewMore(page, productCount)
            console.log("After view more");

            const productElements = await page.evaluate(() => {
                const elements = document.querySelectorAll('.single-product');
                return Array.from(elements).map(element => {
                    const button = element.querySelector('.product-details > div > button');
                    const sizes = button && button.innerText.trim() === 'Add to Cart'
                        ? Array.from(element.querySelectorAll('.product-details > div > div > label'))
                            .slice(1)
                            .map(label => label.innerText.trim())
                        : [];

                    return {
                        title: element.querySelector('.product-details > a > h6')?.innerText.trim(),
                        price: element.querySelector('.product-details > div > h6:nth-child(1)')?.innerText.trim(),
                        featuredimg: element.querySelector('.product-img-block img')?.src,
                        detailUrl: element.querySelector('.product-img-block img')?.parentElement.getAttribute('href'),
                        sizes: Array.from(element.querySelectorAll('.product-details > div > div > label'))
                            .slice(1) // Skip the first label if it's not a size
                            .map(label => label.innerText.trim()),
                    };
                });
            });

            // console.log(productElements);

            // Scrape images and descriptions for each product
            for (const product of productElements) {
                const { imageSlides, productshortdescription } = await scrapeImages(page, product.detailUrl);
                const result = getFirstTwoWords(product.title);

                // Download images and get local paths
                const imageFolder = path.join(__dirname, 'images', result.replace(/\s+/g, '_'));
                if (!fs.existsSync(imageFolder)) {
                    fs.mkdirSync(imageFolder, { recursive: true });
                }

                // const localImagePaths = [];
                // for (const imageUrl of imageSlides) {
                //     const localPath = await downloadImage(imageUrl, imageFolder);
                //     if (localPath) {
                //         localImagePaths.push(localPath);
                //     }
                // }

                // Add product to database
                catProductss.push({
                    productname: product.title,
                    productoriginalprice: product.price,
                    productbrand: result,
                    featuredimg: product.featuredimg,
                    sizename: product.sizes.map(String),
                    producturl: product.detailUrl,
                    // imageUrl: localImagePaths,
                    imageurl: imageSlides, //for img link

                    productshortdescription: productshortdescription,
                    catname: cat.catTitle,
                    productfetchedfrom: baseUrl
                });
            }



        } catch (error) {
            console.error(`Error scraping products frommmmmm ${producturl}:`, error.message);
        }

        try {
            console.log("from try block");

            for (const eachproduct of catProductss) {
                await updateProduct(eachproduct);
                console.log("From Each Product");
            }
            products.push(...catProductss)
            console.log("All products processed.");
            // Enable network domain to control cache
            const client = await page.target().createCDPSession();
            await client.send('Network.clearBrowserCache');
            await client.send('Network.clearBrowserCookies');

            console.log("Cache and cookies cleared!");
            // const productid = await addProductToDatabase(productData);

            // Add many-to-many relationships
            // await addProductRelationships(productid, productData);

        } catch (error) {
            console.error(`Error adding product to database:`, error.message);
        }

    }

    // console.log([[products.length , url]]);

    // return [[products.length , url]];
    return products;
}

// old
// Function to add product to database
// async function addProductToDatabase(product) {
//     console.log("from add product");
//     console.log(product);

//     try {
//         const sql = `INSERT INTO PRODUCTS (
//             productname, productoriginalprice, productbrand, featuredimg, sizename, producturl, imageUrl, productshortdescription, catname, productfetchedfrom
//         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

//         // Execute the INSERT query
//         await DB.run(sql, [
//             product.productname,
//             product.productoriginalprice,
//             product.productbrand,
//             product.featuredimg,
//             JSON.stringify(product.sizename),
//             product.producturl,
//             JSON.stringify(product.imageUrl),
//             product.productshortdescription,
//             product.catname,
//             product.productfetchedfrom
//         ]);

//         // Get the last inserted row ID
//         const row = await DB.get(`SELECT last_insert_rowid() as lastID`);
//         const lastID = row.lastID;

//         if (!lastID) {
//             throw new Error('Failed to retrieve last inserted ID');
//         }

//         console.log('Inserted product with ID:', lastID);
//         return lastID;
//     } catch (error) {
//         console.error('Error adding product to database:', error.message);
//         throw error; // Re-throw the error to handle it in the calling function
//     }
// }

async function addProductToDatabase(product) {
    console.log("from addProductToDatabase");
    console.log(product);

    try {
        // Prepare data for insertion
        const insertData = {
            productname: product.productname,
            productoriginalprice: product.productoriginalprice,
            productbrand: product.productbrand,
            featuredimg: product.featuredimg,
            sizename: product.sizename ? JSON.stringify(product.sizename) : null,
            producturl: product.producturl,
            imageurl: product.imageUrl ? JSON.stringify(product.imageUrl) : null,
            productshortdescription: product.productshortdescription,
            catname: product.catname,
            productfetchedfrom: product.productfetchedfrom,
            productlastupdated: Date.now()
        };

        // Insert into Supabase
        const { data, error } = await DB
            .from('products')
            .insert(insertData)
            .select()
            .single();

        if (error) {
            console.error('Supabase INSERT Error:', error.message);
            throw error;
        }

        console.log('Inserted product with ID:', data.productid);
        return data.productid; // Return Supabase productid
    } catch (error) {
        console.error('Error adding product to Supabase:', error.message);
        throw error;
    }
}



// Function to add many-to-many relationships
async function addProductRelationships(productid, product) {
    try {
        // 1️⃣ Handle Product-Category relationship
        const { data: catRow, error: catError } = await DB
            .from('categories')
            .select('catid')
            .eq('catname', product.catname)
            .single();

        if (catError) {
            console.error('Error fetching category:', catError.message);
        } else if (catRow) {
            await DB
                .from('productcategories')
                .upsert(
                    { productid, categoryid: catRow.catid },
                    { onConflict: ['productid', 'categoryid'] }
                );
        }

        // 2️⃣ Handle Product-Size relationship
        if (product.sizename && Array.isArray(product.sizename)) {
            for (const size of product.sizename) {
                const { data: sizeRow, error: sizeError } = await DB
                    .from('sizes')
                    .select('sizeid')
                    .eq('sizename', size)
                    .single();

                if (!sizeError && sizeRow) {
                    await DB
                        .from('productsizes')
                        .upsert(
                            { productid, sizeid: sizeRow.sizeid },
                            { onConflict: ['productid', 'sizeid'] }
                        );
                }
            }
        }

        // 3️⃣ Handle Product-Brand relationship
        if (product.productbrand) {
            const { data: brandRow, error: brandError } = await DB
                .from('brand')
                .select('brandid')
                .eq('brandname', product.productbrand)
                .single();

            if (!brandError && brandRow) {
                await DB
                    .from('productbrand')
                    .upsert(
                        { productid, brandid: brandRow.brandid },
                        { onConflict: ['productid', 'brandid'] }
                    );
            }
        }

        console.log(`Relationships created for productid: ${productid}`);
    } catch (err) {
        console.error('Error adding product relationships:', err.message);
    }
}




// async function updatproduct(product) {
//     console.log('from updatproduct');

//     const query = `SELECT productid FROM PRODUCTS WHERE producturl = ?`;
//     try {
//         // Step 1: Select the productid based on the producturl
//         await DB.get(query, [product.producturl], async (err, row) => {
//             if (err) {
//                 return console.error(err.message);
//             }
//             console.log(`row : ${row}`);


//             if (row) {
//                 const productid = row.productid;


//                 // Step 2: Update all values where productid matches



//                 let query = 'UPDATE PRODUCTS SET ';
//                 const updates = []
//                 const values = []

//                 if (typeof product.productname !== 'undefined') {
//                     updates.push(`productname = ?`);
//                     values.push(product.productname);
//                 }
//                 if (typeof product.productprice !== 'undefined') {
//                     updates.push(`productprice = ?`);
//                     values.push(product.productprice);
//                 }
//                 if (typeof product.productpricewithoutdiscount !== 'undefined') {
//                     updates.push(`productpricewithoutdiscount = ?`);
//                     values.push(product.productpricewithoutdiscount);
//                 }
//                 if (typeof product.productoriginalprice !== 'undefined') {
//                     updates.push(`productoriginalprice = ?`);
//                     values.push(product.productoriginalprice);
//                 }
//                 if (typeof product.productfetchedfrom !== 'undefined') {
//                     updates.push(`productfetchedfrom = ?`);
//                     values.push(product.productfetchedfrom);
//                 }
//                 if (typeof product.ProductUrl !== 'undefined') {
//                     updates.push(`ProductUrl = ?`);
//                     values.push(product.ProductUrl);
//                 }
//                 if (typeof product.productshortdescription !== 'undefined') {
//                     updates.push(`productshortdescription = ?`);
//                     values.push(product.productshortdescription);
//                 }
//                 if (typeof product.productDescription !== 'undefined') {
//                     updates.push(`productDescription = ?`);
//                     values.push(product.productDescription);
//                 }
//                 if (typeof product.productbrand !== 'undefined') {
//                     updates.push(`productbrand = ?`);
//                     values.push(product.productbrand);
//                 }
//                 if (typeof product.productlastupdated !== 'undefined') {
//                     updates.push(`productlastupdated = ?`);
//                     values.push(product.productlastupdated);
//                 } else {
//                     updates.push(`productlastupdated = ?`);
//                     values.push(Date.now());
//                 }

//                 let sql = query += updates.join(', ') + ' WHERE productid = ?';

//                 try {
//                     await DB.run(sql, [...values, productid], function (err) {
//                         console.log("updated");

//                         if (err) {
//                             // console.error(err.message); // Log the error message
//                             // Check for specific error codes if needed
//                             if (err.code === 'SQLITE_CONSTRAINT') {
//                                 return res.status(400).send({
//                                     code: "400",
//                                     status: "Unique constraint failed",
//                                     message: "A record with this unique value already exists."
//                                 });
//                             } else {
//                                 return res.status(500).send({
//                                     code: "500",
//                                     status: "Internal Server Error",
//                                     message: err.message,
//                                 });
//                             }
//                         }
//                         if (this.changes === 1) {

//                             let data = { status: 200, message: `data updated with id: ${id} ` }
//                             let content = JSON.stringify(data);
//                             console.log(content);
//                         } else {
//                             let data = { status: 201, message: `no data has been changed` }
//                             let content = JSON.stringify(data);
//                             console.log(content);
//                         }

//                     })

//                 } catch (err) {
//                     console.log(err.message);
//                 }

//             } else {
//                 console.log('No product found with the given URL.');
//                 console.log(" product uploaded");

//                 const productid = await addProductToDatabase(product);
//                 await addProductRelationships(productid, product);
//             }
//         })
//     } catch (error) {
//         console.log("qurey");

//     }

// }


// Function to handle "View More" button clicks

async function updateProduct(product) {
    console.log('from updateProduct');

    try {
        // Step 1: Check if the product exists by URL
        const { data: existingRows, error: selectError } = await DB
            .from('products')
            .select('*')
            .eq('producturl', product.producturl)
            .limit(1);

        if (selectError) {
            console.error(`❌ Supabase GET Error: ${selectError.message}`);
            throw selectError;
        }

        if (existingRows && existingRows.length > 0) {
            const existing = existingRows[0];
            const productid = existing.productid;
            console.log(`Product exists with ID: ${productid}`);

            // Step 2: Build the update object
            const updateData = {
                productlastupdated: new Date().toISOString(), // timestamp format
                productprice: typeof product.productprice !== 'undefined' ? product.productprice : existing.productprice,
                productpricewithoutdiscount: typeof product.productpricewithoutdiscount !== 'undefined' ? product.productpricewithoutdiscount : existing.productpricewithoutdiscount,
                productoriginalprice: typeof product.productoriginalprice !== 'undefined' ? product.productoriginalprice : existing.productoriginalprice,
                catname: typeof product.catname !== 'undefined' ?
                    (existing.catname ? `${product.catname}, ${existing.catname}` : product.catname) : existing.catname,
                sizename: typeof product.sizename !== 'undefined' ? JSON.stringify(product.sizename) : existing.sizename,
                productname: product.productname || existing.productname, // required
                productbrand: product.productbrand || existing.productbrand || null,
                featuredimg: product.featuredimg || existing.featuredimg || null,
                productfetchedfrom: product.productfetchedfrom || existing.productfetchedfrom || null,
                producturl: product.producturl || existing.producturl || null,
                imageurl: product.imageurl ? JSON.stringify(product.imageurl) : existing.imageurl,
                productshortdescription: product.productshortdescription || existing.productshortdescription || null,
                productdescription: product.productdescription || existing.productdescription || null
            };

            //if (typeof product.productprice !== 'undefined') updateData.productprice = product.productprice;
           // if (typeof product.productpricewithoutdiscount !== 'undefined') updateData.productpricewithoutdiscount = product.productpricewithoutdiscount;
           // if (typeof product.productoriginalprice !== 'undefined') updateData.productoriginalprice = product.productoriginalprice;

          //  if (typeof product.catname !== 'undefined') {
           //     updateData.catname = existing.catname
         //           ? `${product.catname}, ${existing.catname}`
       //             : product.catname;
        //    }

        //    if (typeof product.sizename !== 'undefined') {
         //       updateData.sizename = JSON.stringify(product.sizename);
           // }

            // Step 3: Upsert into Supabase
            const { data, error: upsertError } = await DB
                .from('products')
                .upsert({ productid, ...updateData }, {
                    onConflict: 'productid',
                    returning: 'representation'
                });

            if (upsertError) {
                console.error({ code: 500, status: "Supabase Upsert Error", message: upsertError.message });
            } else {
                console.log(JSON.stringify({ status: 200, message: `Product upserted for ID: ${productid}`, data }));
            }

        } else {
            console.log('Product not found. Creating new product...');
            // Call your existing function to add new product
            const productid = await addProductToDatabase(product);
            await addProductRelationships(productid, product);
            console.log(`New product added with ID: ${productid}`);
        }

    } catch (error) {
        console.error("Error in updateProduct:", error.message);
    }
}




async function viewMore(page, productCount) {
    const count = Math.ceil(productCount / 12);
    const viewMoreButtonSelector = '#loadmore_btn_category_product';
    let errorCount = 0; // keep track of errors

    await page.waitForSelector(viewMoreButtonSelector, { timeout: 10000 });
    for (let i = 0; i < count; i++) {
        try {
            await page.click(viewMoreButtonSelector);
            console.log(`Button clicked = ${i}`);
            errorCount = 0; // reset on success
            await delay(4000);
        } catch (error) {
            errorCount++;
            console.error('Error clicking "View More" button:', error + i);
            if (errorCount >= 2) {
                console.warn('⚠️ Too many errors. Stopping loop.');
                break; // stop the loop after 2 errors
            }

        }
    }
}
async function scrapeImages(page, url) {

    console.log(`Scraping images from: ${url}`);
    const imageSlides = [];

    const query = `SELECT * FROM PRODUCTS WHERE producturl = ?`;



    try {
        // Step 1: Select the productid based on the producturl
        console.log('from updateProduct TRY BLOCK: ' + url);

        // 🔹 Supabase replacement for old SQLite DB query
        const { data: row, error } = await DB
            .from('products')
            .select('*')
            .eq('producturl', url);

        if (error) {
            console.error(`❌ Supabase GET Error: ${error.message}`);
            throw error;
        }

        console.log(`Row: ${JSON.stringify(row)}`);

        if (row && row.length > 0) {
            console.log("✅ Product already exists");
            return { imageSlides: [], productshortdescription: '' };
        } else {

            try {
                // Navigate to the product detail page
                await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
                const htmlContent = await page.content();

                // Load the HTML into Cheerio
                const $ = cheerio.load(htmlContent);

                // Extract the product description
                const productshortdescription = $('#home p').html();

                // Extract image URLs
                $('#slider img').each((index, element) => {
                    const imgSrc = $(element).attr('src');
                    if (imgSrc) {
                        imageSlides.push(imgSrc);
                    }
                });

                console.log('🖼️ Scraped images:', imageSlides);
                console.log('📝 Scraped description:', productshortdescription);

                // TODO: 
                // - Download these images to your project (if new)
                // - Store them in a folder by product
                // - Return local image paths as imageSlides

                return { imageSlides, productshortdescription };
            } catch (error) {
                console.error('Error fetching images:', error.message);
                return { imageSlides: [], productshortdescription: '' };
            }
        }

    } catch (error) {
        console.error("Error in query:", error.message);
    }


}





// Start the scraping process
export { fetchDataa };