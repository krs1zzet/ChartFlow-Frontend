import api from "./api";
import { FOLDER_ENDPOINTS } from "../utils/apiEndpoints";

const folderService = {
    getFoldersPaged: (params = {}) => {
        const path = FOLDER_ENDPOINTS.GET_FOLDERS_PAGED(params);
        console.log('Fetching paged folders:', path);
        return api.get(path)
            .then(response => {
                console.log('Folders fetched', response.data?.items?.length, 'adet');
                return response;
            })
            .catch(error => {
                console.error('Fetch folders failed', error);
                throw error;
            });
    },

    getFolderById: (id) => {
        console.log('Fetching folder by id:', id);
        return api.get(FOLDER_ENDPOINTS.GET_FOLDER_BY_ID(id))
            .then(response => {
                console.log('Folder fetched successfuly')
            })
    },
    createFolder: (folderData) => {
        console.log('Creating folder:', folderData.name);
        return api.post(FOLDER_ENDPOINTS.CREATE_FOLDER, folderData)
          .then(response => {
            console.log('Folder created successfully');
            return response;
          });
      },
    
      updateFolder: (id, folderData) => {
        console.log('Updating folder:', id);
        return api.put(FOLDER_ENDPOINTS.UPDATE_FOLDER(id), folderData)
          .then(response => {
            console.log('Folder updated successfully');
            return response;
          });
      },
    
      deleteFolder: (id) => {
        console.log('Deleting folder:', id);
        return api.delete(FOLDER_ENDPOINTS.DELETE_FOLDER(id))
          .then(response => {
            console.log('Folder deleted successfully');
            return response;
          });
      },
    };

export default folderService;