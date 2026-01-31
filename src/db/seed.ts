const COUNTRIES = ['United States', 'United Kingdom', 'Germany', 'France', 'Canada', 'Australia', 'Japan', 'Brazil', 'India', 'Nigeria'];
const SEGMENTS = ['Consumer', 'Corporate', 'Home Office', 'Small Business'];
const CATEGORIES = ['Electronics', 'Clothing', 'Home & Garden', 'Sports', 'Books'];
const SUBCATEGORIES: Record<string, string[]> = {
    'Electronics': ['Phones', 'Laptops', 'Accessories', 'Audio'],
    'Clothing': ['Mens', 'Womens', 'Kids', 'Footwear'],
    'Home & Garden': ['Furniture', 'Decor', 'Kitchen', 'Outdoor'],
    'Sports': ['Fitness', 'Team Sports', 'Outdoor Gear', 'Apparel'],
    'Books': ['Fiction', 'Non-Fiction', 'Technical', 'Childrens'],
};
const PAYMENT_METHODS = ['Credit Card', 'PayPal', 'Bank Transfer', 'Apple Pay', 'Crypto'];
const ORDER_STATUSES = ['completed', 'completed', 'completed', 'completed', 'pending', 'cancelled'];

const FIRST_NAMES = ['James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda', 'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica', 'Thomas', 'Sarah', 'Charles', 'Karen', 'Oluwaseun', 'Chidinma', 'Emeka', 'Ngozi', 'Adebayo', 'Fatima', 'Yuki', 'Hiroshi', 'Wei', 'Priya'];
const LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Anderson', 'Taylor', 'Thomas', 'Hernandez', 'Moore', 'Okonkwo', 'Adeyemi', 'Nakamura', 'Zhang', 'Patel'];

const PRODUCT_NAMES: Record<string, string[]> = {
    'Phones': ['ProMax X1', 'Galaxy Ultra', 'Pixel Pro', 'OnePlus Prime'],
    'Laptops': ['MacBook Air M3', 'ThinkPad X1', 'XPS 15', 'Surface Pro'],
    'Accessories': ['USB-C Hub', 'Wireless Charger', 'Phone Case', 'Screen Protector'],
    'Audio': ['AirPods Max', 'Sony WH-1000', 'Bose QC45', 'JBL Flip'],
    'Mens': ['Oxford Shirt', 'Chino Pants', 'Leather Jacket', 'Wool Sweater'],
    'Womens': ['Silk Blouse', 'Maxi Dress', 'Denim Jacket', 'Cashmere Cardigan'],
    'Kids': ['Graphic Tee', 'Jogger Pants', 'Raincoat', 'Sneakers'],
    'Footwear': ['Running Shoes', 'Chelsea Boots', 'Sandals', 'Loafers'],
    'Furniture': ['Standing Desk', 'Ergonomic Chair', 'Bookshelf', 'Sofa'],
    'Decor': ['Wall Art', 'Table Lamp', 'Throw Pillow', 'Area Rug'],
    'Kitchen': ['Knife Set', 'Blender Pro', 'Cast Iron Pan', 'Coffee Maker'],
    'Outdoor': ['Patio Set', 'BBQ Grill', 'Garden Lights', 'Hammock'],
    'Fitness': ['Yoga Mat', 'Dumbbells', 'Resistance Bands', 'Jump Rope'],
    'Team Sports': ['Basketball', 'Soccer Ball', 'Baseball Glove', 'Hockey Stick'],
    'Outdoor Gear': ['Hiking Backpack', 'Tent 4P', 'Sleeping Bag', 'Trekking Poles'],
    'Apparel': ['Compression Shirt', 'Running Shorts', 'Sports Bra', 'Gym Bag'],
    'Fiction': ['The Algorithm', 'Midnight Code', 'Cloud Atlas', 'Digital Dreams'],
    'Non-Fiction': ['Deep Work', 'Atomic Habits', 'The Lean Startup', 'Zero to One'],
    'Technical': ['Clean Code', 'System Design', 'DDIA', 'ML Engineering'],
    'Childrens': ['Adventure Tales', 'Science Fun', 'Bedtime Stories', 'Math Games'],
};

const REVIEW_COMMENTS_POSITIVE = [
    'Excellent quality, highly recommend!',
    'Best purchase I made this year.',
    'Fast shipping and great product.',
    'Exceeded my expectations.',
    'Will definitely buy again.',
];

const REVIEW_COMMENTS_NEGATIVE = [
    'Product arrived damaged.',
    'Not as described, disappointed.',
    'Poor quality for the price.',
    'Took too long to arrive.',
    'Would not recommend.',
];

function randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomElement<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
}

function randomDate(start: Date, end: Date): string {
    const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
    return date.toISOString().split('T')[0];
}

export function generateSeedSQL(): string {
    const statements: string[] = [];

    for (let i = 1; i <= 100; i++) {
        const firstName = randomElement(FIRST_NAMES);
        const lastName = randomElement(LAST_NAMES);
        const name = `${firstName} ${lastName}`;
        const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@example.com`;
        const joinDate = randomDate(new Date('2022-01-01'), new Date('2025-06-01'));
        const country = randomElement(COUNTRIES);
        const segment = randomElement(SEGMENTS);
        statements.push(`INSERT INTO customers VALUES (${i}, '${name}', '${email}', '${joinDate}', '${country}', '${segment}');`);
    }

    let productId = 1;
    for (const category of CATEGORIES) {
        for (const subcategory of SUBCATEGORIES[category]) {
            for (const productName of PRODUCT_NAMES[subcategory]) {
                const price = randomInt(15, 1200) + 0.99;
                const cost = Math.round(price * (0.4 + Math.random() * 0.3) * 100) / 100;
                statements.push(`INSERT INTO products VALUES (${productId}, '${productName}', '${category}', '${subcategory}', ${price}, ${cost});`);
                productId++;
            }
        }
    }
    const totalProducts = productId - 1;

    for (let orderId = 1; orderId <= 300; orderId++) {
        const customerId = randomInt(1, 100);
        const orderDate = randomDate(new Date('2024-01-01'), new Date('2025-12-15'));
        const status = randomElement(ORDER_STATUSES);

        const itemCount = randomInt(1, 4);
        let totalAmount = 0;
        const orderItems: { productId: number; quantity: number; unitPrice: number; discount: number }[] = [];

        const usedProducts = new Set<number>();
        for (let j = 0; j < itemCount; j++) {
            let pid = randomInt(1, totalProducts);
            while (usedProducts.has(pid)) {
                pid = randomInt(1, totalProducts);
            }
            usedProducts.add(pid);

            const quantity = randomInt(1, 3);
            const unitPrice = randomInt(15, 500) + 0.99;
            const discount = Math.random() < 0.3 ? Math.round(Math.random() * 0.2 * 100) / 100 : 0;
            const lineTotal = quantity * unitPrice * (1 - discount);
            totalAmount += lineTotal;
            orderItems.push({ productId: pid, quantity, unitPrice, discount });
        }

        totalAmount = Math.round(totalAmount * 100) / 100;
        statements.push(`INSERT INTO orders VALUES (${orderId}, ${customerId}, '${orderDate}', '${status}', ${totalAmount});`);

        for (const item of orderItems) {
            statements.push(`INSERT INTO order_items VALUES (${orderId}, ${item.productId}, ${item.quantity}, ${item.unitPrice}, ${item.discount});`);
        }

        if (status === 'completed') {
            const paymentDate = orderDate;
            const method = randomElement(PAYMENT_METHODS);
            statements.push(`INSERT INTO payments VALUES (${orderId}, ${orderId}, '${paymentDate}', ${totalAmount}, '${method}');`);
        }
    }

    let reviewId = 1;
    for (let i = 0; i < 200; i++) {
        const productIdForReview = randomInt(1, totalProducts);
        const customerId = randomInt(1, 100);
        const rating = randomInt(1, 5);
        const reviewDate = randomDate(new Date('2024-03-01'), new Date('2025-12-20'));
        const comment = rating >= 4
            ? randomElement(REVIEW_COMMENTS_POSITIVE)
            : rating <= 2
                ? randomElement(REVIEW_COMMENTS_NEGATIVE)
                : 'Product is okay, nothing special.';
        statements.push(`INSERT INTO reviews VALUES (${reviewId}, ${productIdForReview}, ${customerId}, ${rating}, '${reviewDate}', '${comment}');`);
        reviewId++;
    }

    return statements.join('\n');
}
