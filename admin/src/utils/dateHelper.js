export const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    
    const options = { day: '2-digit', month: 'short', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-IN', options);
  };
  
  export const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    
    const options = { 
      day: '2-digit', month: 'short', year: 'numeric', 
      hour: '2-digit', minute: '2-digit' 
    };
    return new Date(dateString).toLocaleDateString('en-IN', options);
  };