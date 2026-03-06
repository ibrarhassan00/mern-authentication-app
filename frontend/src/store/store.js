import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';

// ============================================
// Redux Store – Poori app ka central data store
// ============================================

// Sochlo yeh ek bada dabba hai
// Jisme sari app ki state rakhi hai
const store = configureStore({
    reducer: {
        auth: authReducer,  // Baad mein files, vitals, ai bhi add honge
      
        
    },
});

export default store;