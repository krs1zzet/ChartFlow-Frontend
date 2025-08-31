import api from "./api";
import { MEDIA_ENDPOINTS } from "../utils/apiEndpoints";

const mediaService = {
    uploadMedia: (file) =>{
        const formData = new FormData();
        formData.append('media' , file);

        return api.post(MEDIA_ENDPOINTS.UPLOAD_IMAGE, formData, {
            headers:{
                'Content-Type': 'multipart/form-data',
            },
        })
        .then(response => {
            console.log('Media uploaded successful');
            return response;
        })
        .catch(error => {
            console.error('Media upload failed', error);
            throw error;
        });
    },

    getMediaById: (id) => {
        return api.get(MEDIA_ENDPOINTS.GET_MEDIA_BY_ID(id))
          .then(response => {
            console.log('✅ Fetched media by ID');
            return response.data;
          })
          .catch(error => {
            console.error(' Fetch media by ID failed', error);
            throw error;
          });
      },
    };

    export default mediaService;