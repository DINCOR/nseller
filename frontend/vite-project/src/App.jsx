import { BrowserRouter, Route, Routes } from 'react-router-dom';

import Footer from './components/shared/footer/footer.jsx';
import ProtectedRoute from './components/shared/ProtectedRoute.jsx';

import Header from './components/headers/headerUsers/Header.jsx';
import HeaderWhite from './components/headers/headerWhite/Header.jsx';

import Register from './components/auth/register/registrationSalesman.jsx';
import Login from './components/auth/login/LoginSalesman.jsx';

import MainUsers from './components/role/buyer/mainPage/mainUsers.jsx';
import Vehicles from './components/role/buyer/vehicles/vehicles.jsx';

import MainSaler from './components/role/seller/mainSeller/mainSaler.jsx';
import Layout from './components/role/seller/layout/Layout.jsx';
import MyAds from './components/role/seller/myAds/myAds.jsx';
import Redact from './components/role/seller/editAd/redact.jsx';
import SubscriptionPage from './components/role/seller/subscription/subscriptionPage.jsx';
import Settings from './components/role/seller/settings/settings.jsx';

import Admin from './components/role/admin/admin.jsx';

import Message from './components/shared/message/message/message.jsx';
import Messages from './components/shared/message/messages/messages.jsx';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route
                    path="/"
                    element={
                        <>
                            <MainSaler />
                            <Footer />
                        </>
                    }
                />

                <Route
                    path="/registrationSalesman"
                    element={
                        <>
                            <HeaderWhite />
                            <Register />
                            <Footer />
                        </>
                    }
                />

                <Route
                    path="/login-sales"
                    element={
                        <>
                            <HeaderWhite />
                            <Login />
                            <Footer />
                        </>
                    }
                />

                <Route
                    path="/mainUsers"
                    element={
                        <ProtectedRoute allowedRoles={['buyer']}>
                            <Header />
                            <MainUsers />
                            <Footer />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/vehicles"
                    element={
                        <ProtectedRoute allowedRoles={['buyer']}>
                            <Header />
                            <Vehicles />
                            <Footer />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/my-ads"
                    element={
                        <ProtectedRoute allowedRoles={['seller', 'admin']}>
                            <Layout />
                        </ProtectedRoute>
                    }>
                    <Route index element={<MyAds />} />
                    <Route path="messages" element={<Message />} />
                    <Route path="subscription" element={<SubscriptionPage />} />
                    <Route path="profile" element={<Settings />} />
                </Route>

                <Route
                    path="/redact/:id"
                    element={
                        <ProtectedRoute allowedRoles={['seller', 'admin']}>
                            <>
                                <HeaderWhite />
                                <Redact />
                                <Footer />
                            </>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/messages"
                    element={
                        <ProtectedRoute allowedRoles={['seller', 'admin']}>
                            <>
                                <HeaderWhite />
                                <Messages />
                                <Footer />
                            </>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute allowedRoles={['admin']}>
                            <>
                                <Admin />
                                <Footer />
                            </>
                        </ProtectedRoute>
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
