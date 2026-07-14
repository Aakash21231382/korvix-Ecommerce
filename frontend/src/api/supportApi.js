import axiosInstance from './axiosInstance';

export const supportApi = {
  // Create Support Ticket (🔒 Protected)
  createTicket: (ticketData) => {
    return axiosInstance.post('/support', ticketData);
  },

  // Get My Tickets (🔒 Protected)
  getMyTickets: () => {
    return axiosInstance.get('/support/my');
  },

  // Get All Tickets (👑 Admin)
  getAllTickets: (params) => {
    return axiosInstance.get('/support/all', { params });
  },

  // Get Ticket Details By ID (🔒 Protected)
  getTicketById: (id) => {
    return axiosInstance.get(`/support/${id}`);
  },

  // Reply to Ticket (🔒 Protected)
  replyToTicket: (id, replyData) => {
    return axiosInstance.post(`/support/${id}/reply`, replyData);
  },

  // Close Ticket (🔒 Protected)
  closeTicket: (id) => {
    return axiosInstance.patch(`/support/${id}/close`);
  }
};