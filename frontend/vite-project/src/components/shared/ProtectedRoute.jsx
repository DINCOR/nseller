import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children, allowedRoles }) {
    const token = localStorage.getItem('token');

    if (!token) {
        return <Navigate to="/login-sales" replace />;
    }

    const user = JSON.parse(localStorage.getItem('user'));

    if (!user || !allowedRoles.includes(user.role)) {
        return <Navigate to="/" replace />;
    }

    return children;
}

export default ProtectedRoute;
