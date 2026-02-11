// Firestore helpers for Urban Threads: products collection + user cart

// Get all products from Firestore collection "products"
async function getProductsFromFirestore() {
    if (typeof firebase === 'undefined') return [];
    try {
        const snapshot = await firebase.firestore().collection('products').get();
        if (snapshot.empty) return [];
        return snapshot.docs.map(doc => {
            const d = doc.data();
            const imgUrl = String(d.imageURL || d.imageUrl || d.image_url || d.image || '').trim();
            return {
                id: doc.id,
                name: d.name || '',
                price: Number(d.price) || 0,
                category: (d.category || '').toLowerCase().replace(/\s+/g, ''),
                description: d.description || '',
                image: imgUrl,
                imageURL: imgUrl,
                sizes: d.sizes || ['One Size'],
                colors: d.colors || []
            };
        });
    } catch (err) {
        console.error('Firestore getProducts error:', err);
        return [];
    }
}

// Get current user's cart from Firestore: users/{uid} document, field "cart"
async function getUserCartFromFirestore(uid) {
    if (typeof firebase === 'undefined' || !uid) return [];
    try {
        const doc = await firebase.firestore().doc(`users/${uid}`).get();
        if (!doc.exists || !doc.data().cart) return [];
        const items = doc.data().cart;
        return items.map(i => ({
            id: i.productId,
            name: i.name,
            price: Number(i.price) || 0,
            image: i.image || i.imageURL || '',
            quantity: Math.max(1, Number(i.quantity) || 1)
        }));
    } catch (err) {
        console.error('Firestore getUserCart error:', err);
        return [];
    }
}

// Save current user's cart to Firestore: users/{uid} document, field "cart"
async function setUserCartInFirestore(uid, cartItems) {
    if (typeof firebase === 'undefined' || !uid) return false;
    try {
        const items = cartItems.map(item => ({
            productId: String(item.id),
            name: item.name,
            price: item.price,
            image: item.image || '',
            quantity: item.quantity
        }));
        await firebase.firestore().doc(`users/${uid}`).set({ cart: items }, { merge: true });
        return true;
    } catch (err) {
        console.error('Firestore setUserCart error:', err);
        return false;
    }
}

// Add a sample product document to Firestore (e.g. for first-time setup)
async function seedSampleProduct() {
    if (typeof firebase === 'undefined') return false;
    try {
        await firebase.firestore().collection('products').add({
            name: 'Oversized Hoodie',
            price: 49.99,
            category: 'Hoodies',
            description: 'Soft cotton hoodie in oversized fit.',
            imageURL: 'https://example.com/hoodie.jpg'
        });
        console.log('Sample product added to Firestore');
        return true;
    } catch (err) {
        console.error('Seed product error:', err);
        return false;
    }
}

// Curated 8 products with your names and prices (imageURL = Imgur from collection)
var CURATED_PRODUCTS = [
    { name: 'Silver watch and bracelet set', price: 79.99, category: 'Accessories', description: 'Elegant silver watch paired with matching bracelet.', imageURL: 'https://i.imgur.com/i8kEkVe.jpg' },
    { name: 'Embellished Floral T-shirt', price: 38.99, category: 'T-shirts', description: 'Beautiful t-shirt adorned with embellished floral details.', imageURL: 'https://i.imgur.com/NXLinsY.jpg' },
    { name: 'Chocolate satin side knot blouse', price: 79.99, category: 'T-shirts', description: 'Rich chocolate satin blouse with side knot detail.', imageURL: 'https://i.imgur.com/iCDLvOm.jpg' },
    { name: 'Black and white striped knot blouse', price: 89.99, category: 'T-shirts', description: 'Chic striped blouse with front knot detail.', imageURL: 'https://i.imgur.com/3VQiRpF.jpg' },
    { name: 'Rose gold transparent sunglasses', price: 279.99, category: 'Accessories', description: 'Elegant rose-gold frame sunglasses with transparent lenses.', imageURL: 'https://i.imgur.com/J5uPRFv.jpg' },
    { name: 'Lettering Long Sleeve', price: 189.99, category: 'Hoodies', description: 'Long sleeve hoodie featuring bold lettering design.', imageURL: 'https://i.imgur.com/iw8qNHQ.jpg' },
    { name: 'Sublimation print nature t-shirt', price: 36.90, category: 'T-shirts', description: 'Vibrant t-shirt with nature-inspired sublimation print.', imageURL: 'https://i.imgur.com/6LyPmDH.jpg' },
    { name: 'Silver interlocking hearts necklace', price: 49.99, category: 'Accessories', description: 'Silver necklace featuring interlocking heart pendants.', imageURL: 'https://i.imgur.com/hZRjMWx.jpg' }
];

// Seed these products into Firestore. In browser console: seedCuratedProductsToFirestore()
async function seedCuratedProductsToFirestore() {
    if (typeof firebase === 'undefined') return 0;
    var col = firebase.firestore().collection('products');
    var count = 0;
    for (var i = 0; i < CURATED_PRODUCTS.length; i++) {
        var p = CURATED_PRODUCTS[i];
        await col.add({
            name: p.name,
            price: p.price,
            category: p.category,
            description: p.description || '',
            imageURL: p.imageURL || ''
        });
        count++;
    }
    console.log('Seeded ' + count + ' curated products. Refresh the page to see them.');
    return count;
}
