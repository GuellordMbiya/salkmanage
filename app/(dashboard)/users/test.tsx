// export const userService = {
//   async getUsers(params?: {
//     role?: string;
//     is_active?: boolean;
//     is_verified?: boolean;
//     search?: string;
//   }): Promise<User[]> {
//     const response = await api.get('/users/users/', { params });
//     const {results} = response.data
//     console.log(results)
//     return results;2
//   },

//   async getUser(id: number): Promise<User> {
//     const response = await api.get(`/users/users/${id}/`);
//     return response.data;
//   },

//   async createUser(data: FormData | Partial<User>): Promise<User> {
//     const isFormData = data instanceof FormData;
//     const response = await api.post('/users/users/', data, {
//       headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
//     });
//     return response.data;
//   },

//   async updateUser(id: number, data: FormData | Partial<User>): Promise<User> {
//     const isFormData = data instanceof FormData;
//     const response = await api.patch(`/users/users/${id}/`, data, {
//       headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
//     });
//     return response.data;
//   },

//   async deleteUser(id: number): Promise<void> {
//     await api.delete(`/users/users/${id}/`);
//   },

//   async getUserStats(id: number): Promise<any> {
//     const response = await api.get(`/users/users/${id}/stats/`);
//     return response.data;
//   },

//   async getUserActivity(id: number): Promise<any> {
//     const response = await api.get(`/users/users/${id}/activity/`);
//     return response.data;
//   },

//   async resetPassword(id: number): Promise<void> {
//     await api.post(`/users/users/${id}/reset-password/`);
//   },

//   async deactivateUser(id: number): Promise<void> {
//     await api.post(`/users/users/${id}/deactivate/`);
//   }
// };