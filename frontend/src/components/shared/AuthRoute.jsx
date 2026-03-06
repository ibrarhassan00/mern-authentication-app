import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

const AuthRoute = () => {
    const { user } = useSelector((state) => state.auth);


   // Logged in hai to dashboard bhejo (login page kyun dikhayein?)
    if (user && user.isLoggedIn) {
        return <Navigate to="/dashboard" />;
    }
    
    return <Outlet />;

};

export default AuthRoute;