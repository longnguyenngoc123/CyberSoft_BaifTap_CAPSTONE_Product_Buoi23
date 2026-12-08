import Product from "../model/Product.js";
import ProductService from "../service/productService.js";

// >>> Declare global varible
const service = new ProductService();


// >>> CRUD operation function

function getId(id) {
    return document.getElementById(id);
}

function getAllProduct() {
    const promise = service.getAllProduct();
    promise.then(function(result) {
        let data = [];
        const sortType = getId("sort-price").value;
        const keyword = getId("search-product").value;
        data = doFilterSort(sortType, keyword, result.data);
        renderListProduct(data);
    })
    .catch(function(error){
        alert(`Failed to fetch product list: ${error}`);
    })
}

function addProduct() {
    const data = getDataFromModal();
    if (data !== null) {
        const promise = service.addPrdouct(data);
        promise.then(function() {
            getAllProduct();
            closeProductModal();
        })
        .catch(function(error){
            alert(`Failed to add product: ${error}`);
        })
    }
}

function handleDelete(id) {
     const isConfirmed = confirm("Are you sure you want to delete this product?");

    if (isConfirmed) {
        const promise = service.deleteProduct(id);

        promise.then(function() {
            getAllProduct();
        })
        .catch(function(error) {
            alert(`Failed to delete product: ${error}`);
        });
    }
}


function handleEdit(id) {
    const promise = service.getProductById(id);
    promise.then(function(result) {
        const data = result.data;
        getId("product-name").value = data.name;
        getId("product-price").value = data.price;
        getId("product-screen").value = data.screen;
        getId("product-back-camera").value = data.backCamera;
        getId("product-front-camera").value = data.frontCamera;
        getId("product-image").value = data.img;
        getId("product-description").value = data.desc;
        getId("product-brand").value = data.type;
        openProductModalUpdate(data.id);
    })
    .catch(function(error){
        alert(`Failed to get product info: ${error}`);
    })
   
}


function updateProduct(id) {
    const product = getDataFromModal();
    if (product != null)
    {
        const promise = service.updateProduct(id, product);
        promise.then(function() {
            getAllProduct();
            closeProductModal();
        })
        .catch(function(error){
            alert(`Failed to add product: ${error}`);
        })
    }
}



// >>> Rendering

function renderListProduct(data) {
    let content = "";

    data.forEach(function(product, i) {
        content += `
            <tr>
                <td class="table-cell table-cell--admin">
                    <div class="table-secondary-text">
                        ${i + 1}
                    </div>
                </td>

                <td class="table-cell table-cell--admin">
                    <div class="table-secondary-text">
                        ${product.id}
                    </div>
                </td>

                <td class="table-cell table-cell--admin">
                    <div class="table-product-name">
                        ${product.name}
                    </div>
                </td>

                <td class="table-cell table-cell--admin">
                    ${product.type}
                </td>

                <td class="table-cell table-cell--admin">
                    <img src="${product.img}" class="admin-product-image" />
                </td>

                <td class="table-cell table-cell--admin table-price">
                    $${product.price}
                </td>

                <td class="table-cell table-cell--admin table-cell--right">
                    <div class="table-actions">
                        <button class="table-action table-action--edit"
                            onclick="handleEdit(${product.id})">
                            Edit
                        </button>

                        <button class="table-action table-action--delete"
                            onclick="handleDelete(${product.id})">
                            Delete
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });

    getId("admin-product-list").innerHTML = content;

    getId("total-products").innerHTML = data.length;

    getId("samsung-products").innerHTML = data.filter(
        (product) => product.type === "Samsung"
    ).length;

    getId("iphone-products").innerHTML = data.filter(
        (product) => product.type === "Iphone"
    ).length;
}


// >>> Sub feature => Sorting, filtering keywork, validation

function sortProductByPrice(sortType, listProduct) {
    
    return sortType === "asc" 
    ? [...listProduct].sort((a, b) => a.price - b.price)
    : [...listProduct].sort((a, b) => b.price - a.price);
}


function filterByKeyWord(keyword, listProduct) {
    return listProduct.filter((product) => 
        product.name.toLowerCase().includes(keyword.toLowerCase()));
}


function doFilterSort(sortType, keyword, listProduct) {
    let newList = [];
    if (keyword !== null && keyword !== "") {
            newList = filterByKeyWord(keyword, listProduct);
    }
    else {
        newList = listProduct;
    }

    if (sortType !== null && sortType !== "") {
        newList = sortProductByPrice(sortType, newList);
    }
    return newList;
}

function validateText(text, divId) {
    if (text === null || text.trim() === "") {
        getId(`${divId}-error`).classList.remove("hidden");
        return false;
    }
    getId(`${divId}-error`).classList.add("hidden");
    return true;
}

function validatePrice(value) {
    if (value === null || value.trim() === "") {
        getId("product-price-error").classList.remove("hidden");
        return false;
    }

    if (value < 0) {
        getId("product-price-error").classList.remove("hidden");
        getId("product-price-error").innerHTML = "Price must be greater than 0";
        return false;
    }
    getId("product-price-error").classList.add("hidden");
    return true;
}


function validateImgURL(url) {
    if (url === null || url.trim() === "") {
        getId("product-img-error").classList.add("hidden");
        return true;
    }

    try {
        const parsedUrl = new URL(url);

        if (parsedUrl.protocol !== "http:" &&
            parsedUrl.protocol !== "https:") {
            throw new Error("Invalid protocol");
        }

        getId("product-img-error").classList.add("hidden");
        return true;

    } catch (error) {
        getId("product-img-error").classList.remove("hidden");
        return false;
    }

}


// >>> Handle modal interaction and modal data

const addProductButton = getId("add-product-button");
const productFormSection = getId("product-form-section");
const productForm = getId("product-form");
const closeFormButton = getId("close-form-button");


const cancelButton = `<button onClick="closeProductModal()" type="button"
                        class="save-product-button">
                            Cancel
                     </button>`

function openProductModalAdd() {
    getId("form-title").innerHTML = "Add a product";
    const addButton = `<button
                            onclick="addProduct()"
                            type="button"
                            class="save-product-button">
                            Save product
                        </button>`;
    getId("modal-footer").innerHTML = `${cancelButton} ${addButton}`;
    productFormSection.classList.remove("hidden");
    productFormSection.classList.add("flex");

}


function openProductModalUpdate(id) {
    getId("form-title").innerHTML = "Update a product";
    const updateButton = `<button onClick="updateProduct(${id})" type="button"
                            class="save-product-button">
                                Update product
                        </button>`
    getId("modal-footer").innerHTML = `${cancelButton} ${updateButton}`;
    productFormSection.classList.remove("hidden");
    productFormSection.classList.add("flex");
}


function closeProductModal() {
    productFormSection.classList.add("hidden");
    productFormSection.classList.remove("flex");

    // Reset modal input
    productForm.reset();

    // Clear validation errors ([id$="-error"] find every tag with id end with error)
    // Example: product-brand-error, product-name-error, ...-error;
    document.querySelectorAll('[id$="-error"]').forEach(error => {
        error.classList.add("hidden");
    });
}


addProductButton.addEventListener("click", openProductModalAdd);
closeFormButton.addEventListener("click", closeProductModal);

// Close model when click outside
productFormSection.addEventListener("click", (event) => {
    if (event.target === productFormSection) {
        closeProductModal();
    }
});

// Close model when hit Esc
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" &&
        !productFormSection.classList.contains("hidden")) {
        closeProductModal();
    }
});

function getDataFromModal() {
    const name = getId("product-name").value;
    const price = getId("product-price").value;
    const screen = getId("product-screen").value;
    const backCamera = getId("product-back-camera").value;
    const frontCamera = getId("product-front-camera").value;
    const img = getId("product-image").value;
    const desc = getId("product-description").value;
    const type = getId("product-brand").value;

    let isValid = true;

    isValid &= validateText(name, "product-name");
    isValid &= validateText(screen, "product-screen");
    isValid &= validateText(backCamera, "product-back-camera");
    isValid &= validateText(frontCamera, "product-front-camera");
    isValid &= validateText(type, "product-brand");
    isValid &= validateImgURL(img);
    isValid &= validatePrice(price);

    if (!isValid) return null;

    const product = new Product("", name, price, screen, backCamera, frontCamera, img, desc, type);

    return product;
}



// >>> HTML interaction

getId("sort-price").onchange = (() => {
    getAllProduct();
})

getId("search-product").onkeyup = (() => {
    getAllProduct();
})

getAllProduct();


// Window handler

window.handleDelete = handleDelete;
window.handleEdit = handleEdit;
window.addProduct = addProduct;
window.updateProduct = updateProduct;
window.closeProductModal = closeProductModal;
