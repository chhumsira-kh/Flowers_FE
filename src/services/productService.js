import api from "./api";

export const productService = {    async getAllProducts() {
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
    }


}

export default productService;