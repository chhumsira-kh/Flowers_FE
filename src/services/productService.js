import api from "./api";

export const productService = {
    async getAllProducts() {
        try {
            const response = await api.get("/products");
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    async getProductById(id) {
        try {
            const response = await api.get(`/products/${id}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    async createProduct(payload) {
        try {
            const response = await api.post("/products", payload);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    async updateProduct(id, payload) {
        try {
            const response = await api.put(`/products/${id}`, payload);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    async deleteProduct(id) {
        try {
            const response = await api.delete(`/products/${id}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    //category
    async getAllcategory() {
        try {
            const response = await api.get("/categories");
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    async getCategoryById(id) {
        try {
            const response = await api.get(`/categories/${id}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    async createCategory(payload) {
        try {
            const response = await api.post("/categories", payload);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    async updateCategory(id, payload) {
        try {
            const response = await api.put(`/categories/${id}`, payload);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    async deleteCategory(id) {
        try {
            const response = await api.delete(`/categories/${id}`);
            return response.data;
        } catch (error) {
            throw error;
        }
    },
};

export default productService;