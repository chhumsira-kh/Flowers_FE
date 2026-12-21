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

    //category
    async getAllcategory() {
        try {
            const response = await api.get("/category");
            return response.data;
        }catch(error){
            console.error
        }
    },


}

export default productService;