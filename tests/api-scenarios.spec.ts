import test, { expect, request } from "@playwright/test";


// helpers kiểm tra kiểu/dạng
function isNonEmptyString(v): boolean {
    return typeof v === 'string' && v.trim().length > 0;
}

function isPositiveNumber(v): boolean {
    return typeof v === 'number' && v > 0;
}

let productId: number
let userId: number

test('TC-05: Luồng duyệt và đặt hàng', async ({ request }) => {
    await test.step('Bước 1: Lấy sản phẩm theo category', async () => {
        // Lấy sản phẩm theo category: electronics
        const response = await request.get('/products/category/electronics');
        // Xác nhận status
        expect(response.status()).toBe(200);
        // Xác nhận response body là Array và có độ dài lớn hơn 0
        const body = await response.json();
        expect(Array.isArray(body)).toBeTruthy();
        expect(body.length).toBeGreaterThan(0);
        // Xác nhận filter đúng - mỗi phần tử có category === 'electronics'
        for (const product of body) {
            expect(product.category).toBe('electronics');
        }
        productId = body[0].id
        expect(typeof productId).toBe('number');
        console.log(productId);
    })
    await test.step('Bước 2: Xem chi tiết sản phẩm (đối chiếu với Bước 1).', async () => {
        // Lấy thông tin chi tiết sản phẩm
        const response = await request.get(`/products/${productId}`);
        // Xác nhận status
        expect(response.status()).toBe(200);
        // Xác nhận id trong response bằng productId 
        const body = await response.json();
        expect(body.id).toBe(productId);
        // Xác nhận category bằng 'electronics' 
        expect(body.category).toBe('electronics');
        // Xác nhận price là số dương.
        expect(isPositiveNumber(body.price)).toBeTruthy();
        // Xác nhận title là non-empty string.
        expect(isNonEmptyString(body.title)).toBeTruthy();
    })
    await test.step('Bước 3: Lấy thông tin người dùng', async () => {
        // Lấy thông tin user có id=1
        const response = await request.get('/users/1')
        // Xác nhận status
        expect(response.status()).toBe(200);
        // Xác nhận id=1 
        const body = await response.json();
        expect(body.id).toBe(1);
        // Xác nhận email là non-empty string và chứa ký tự @ 
        expect(isNonEmptyString(body.email)).toBeTruthy();
        expect(body.email).toContain('@')
        // Xác nhận name.firstname và name.lastname đều là non-empty string.
        expect(isNonEmptyString(body.name.firstname)).toBeTruthy();
        expect(isNonEmptyString(body.name.lastname)).toBeTruthy();
        // Lưu id vào biến userId.
        userId = body.id
        console.log(userId);
    });
    await test.step('Bước 4: Tạo giỏ hàng', async () => {
        // Tạo giỏ hàng
        const response = await request.post('/carts', {
            data: {
                userId, date: "<YYYY-MM-DD>", products: [{ productId, quantity: 2 }]
            }
        })
        // Xác nhận status
        expect([200, 201]).toContain(response.status());
        // Xác nhận response có id với kiểu number.
        const body = await response.json();
        expect(typeof body.id).toBe('number');

        // Xác nhận userId trong response bằng userId đã gửi 
        expect(body.userId).toBe(userId)
        // Xác nhận products là Array, độ dài bằng 1
        expect(Array.isArray(body.products)).toBeTruthy();
        expect(body.products.length).toBe(1);
        // Xác nhận products[0].productId bằng productId đã gửi.
        expect(body.products[0].productId).toBe(productId);
        // Xác nhận products[0].quantity bằng 2.
        expect(body.products[0].quantity).toBe(2)
        console.log(body)
    });
});

test('TC-06: Luồng quản lý sản phẩm (Product CRUD Flow)', async ({ request }) => {
    let createdId: number
    const newProduct = {
        title: 'SP 1', price: '100', description: 'testAPI', image: 'http://example.com', category: 'ctgexam'
    }

    await test.step('Bước 1: Tạo sản phẩm mới', async () => {
        // Tạo sản phẩm mới 
        const newProduct = {
            title: 'SP 1', price: '100', description: 'testAPI', image: 'http://example.com', category: 'ctgexam'
        }
        const response = await request.post('/products', {
            data: newProduct
        })
        // Xác nhận status
        expect([200, 201]).toContain(response.status());
        // Xác nhận response có id kiểu number. Lưu vào biến createdId.
        const body = await response.json();
        expect(typeof body.id).toBe('number');
        createdId = body.id;
        // Xác nhận MỌI field trong response
        expect(body.title).toBe(newProduct.title);
        expect(body.price).toBe(newProduct.price);
        expect(body.description).toBe(newProduct.description);
        expect(body.image).toBe(newProduct.image);
        expect(body.category).toBe(newProduct.category);
        // console.log(body)

    });
    await test.step('Bước 2: Cập nhật sản phẩm:', async () => {
        const response = await request.put(`/products/${createdId}`, {
            data: {
                title: newProduct.title,
                price: 101,
                description: 'testAPI_new',
                image: newProduct.image,
                category: newProduct.category
            }
        })
        // Xác nhận status
        expect(response.status()).toBe(200);
        // Xác nhận id vẫn bằng createdId (không đổi sau PUT)
        const body = await response.json();
        expect(body.id).toBe(createdId);
        // Xác nhận price bằng price mới.
        expect(body.price).toBe(101);
        // Xác nhận description bằng description mới.
        expect(body.description).toBe('testAPI_new');
        // console.log(body)
    });
    await test.step('Bước 3: Cập nhật một phần:', async () => {
        const response = await request.patch(`/products/${createdId}`, {
            data: {
                title: 'new_SP 1'
            }
        });
        // Xác nhận status
        expect(response.status()).toBe(200);
        // Xác nhận id vẫn bằng createdId (không đổi sau PATCH)
        const body = await response.json();
        expect(body.id).toBe(createdId);
        // Xác nhận title trong response khớp với giá trị mới.
        expect(body.title).toBe('new_SP 1');

    });
    await test.step('Bước 4: Xoá sản phẩm', async () => {
        // Xoá sản phẩm
        const response = await request.delete(`/products/${createdId}`);
        // Xác nhận status
        expect(response.status()).toBe(200);
        // console.log(response)
        // TH text bắt đầu bằng {
        if ((await response.text()).startsWith('{')) {
            const body = await response.json();
            // xác nhận body không null, không undefined.
            expect(body).not.toBeNull();
            expect(body).not.toBeUndefined();
            // Xác nhận id trong body bằng createdId
            expect(body.id).toBe(createdId);
            // console.log('====AFTER PARSE====')
            // console.log(body)
        }


    });
})

