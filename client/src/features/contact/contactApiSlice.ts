import { apiSlice } from "../../app/api/apiSlice";

export const contactApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    sendContactMessage: builder.mutation<{ success: boolean; message: string }, ContactFormData>({
      query: (formData) => ({
        url: '/contact',
        method: 'POST',
        body: formData,
      }),
    }),
  }),
});

export const { useSendContactMessageMutation } = contactApiSlice;

interface ContactFormData {
  name: string;
  email: string;
  message: string;
}
