import test, { expect, request } from "@playwright/test";

// helpers kiểm tra kiểu/dạng
function isNonEmptyString(v): boolean {
    return typeof v === 'string' && v.length > 0;
}

function isPositiveNumber(v): boolean {
    return typeof v === 'number' && v > 0;
}

test.describe('Standalone API Tests', () => {
    // biến validCategories có scope describe
    let validCategories: string[]

    test.beforeAll(async ({ request }) => {
        // Lấy danh sách categories
        const response = await request.get('/products/categories');
        expect(response.status()).toBe(200);
        // Lưu vào biến validCategories (scope describe)
        validCategories = await response.json();
        expect(Array.isArray(validCategories)).toBeTruthy();
        expect(validCategories.length).toBeGreaterThan(0);

    })
    test('TC-01: GET /products', async ({ request }) => {
        // 1.Lấy danh sách sản phẩm
        const response = await request.get('/products');
        // 2.Xác nhận status
        expect(response.status()).toBe(200);
        const body = await response.json();

        // 3.Xác nhận response body là Array và có độ dài lớn hơn 0
        expect(Array.isArray(body)).toBeTruthy();
        expect(body.length).toBeGreaterThan(0);

        // 4.  Kiểm tra schema toàn bộ phần tử

        const ids = new Set<number>();
        for (const product of body) {
            // a.id là number
            expect(typeof product.id).toBe('number');
            // b.title là non-empty string
            expect(isNonEmptyString(product.title)).toBeTruthy();
            // c.price là số dương
            expect(isPositiveNumber(product.price)).toBeTruthy();
            // d. category là non-empty string.
            expect(isNonEmptyString(product.category)).toBeTruthy();

            // 5. Xác nhận toàn bộ id là duy nhất
            expect(ids.has(product.id)).toBe(false);
            ids.add(product.id);
        }

    });
    test('TC-02: GET /products/:id', async ({ request }) => {
        // 2.Lấy thông tin sp có id =1 
        const response = await request.get('/products/1');
        // 3.Xác nhận status
        expect(response.status()).toBe(200);
        // 4.Xác nhận trường id trong response bằng 1
        const body = await response.json();
        expect(body.id).toBe(1);
        // 5.Xác nhận title là non-empty string.
        expect(isNonEmptyString(body.title)).toBeTruthy();
        // 6.Xác nhận category phải nằm trong validCategories
        expect(validCategories).toContain(body.category);
        // 7.Xác nhận rating object
        // a. rating.rate là number, > 0 và ≤ 5 
        expect(typeof body.rating.rate).toBe('number');
        expect(body.rating.rate).toBeGreaterThan(0);
        expect(body.rating.rate).toBeLessThanOrEqual(5);
        // b. rating.count là number, ≥ 0.
        expect(typeof body.rating.count).toBe('number');
        expect(body.rating.count).toBeGreaterThanOrEqual(0);

    });

    test('TC-03: POST /products', async ({ request }) => {
        // 1. Tạo payload sản phẩm mới
        const newProduct = {
            title: 'Test Product for Exam',
            price: 99.99,
            description: 'A product created by automated API test.',
            image: 'https://i.pravatar.cc',
            category: 'electronics',
        };
        // 2. Tạo sản phẩm mới với payload trên
        const response = await request.post('/products', 
            {data: newProduct            }
        );
        // 3. Xác nhận status là 200 hoặc 201
        expect([200, 201]).toContain(response.status());

        const body = await response.json();
        // 4. Xác nhận response có id là number và lớn hơn 0.
        expect(typeof body.id).toBe('number');
        expect(body.id).toBeGreaterThan(0);

        // 5. Xác nhận 3 field chính trong response khớp với payload đã gửi
        expect(body.title).toBe(newProduct.title);
        expect(body.price).toBe(newProduct.price);
        expect(body.category).toBe(newProduct.category);
    })

    test('TC-04: DELETE /products/:id', async ({ request }) => {
        // 1.Xoá sản phẩm có id=6
        const response = await request.delete('/products/6');
        // 2. Xác nhận status là 200
        expect(response.status()).toBe(200);

        const body = await response.json();
        // 3.Xác nhận body không null, không undefined, có kiểu object, không phải Array.
        expect(body).not.toBeNull();
        expect(body).not.toBeUndefined();
        expect(typeof body).toBe('object');
        expect(Array.isArray(body)).toBeFalsy();

        // 4.Xác nhận id trong response bằng 6
        expect(body.id).toBe(6)
        // 5.Xác nhận object trả về vẫn giữ các field sản phẩm cốt lõi
        expect(isNonEmptyString(body.title)).toBeTruthy();
        expect(isPositiveNumber(body.price)).toBeTruthy();
    })
})
