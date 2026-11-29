import { Routes, Route, Navigate, Outlet, Link, useLocation } from "react-router-dom";
import { LayoutDashboard, CalendarCheck, Heart, Map, MessageSquare, Star, Bell, User, Building2, ListChecks, Calendar, Users, Wallet, CreditCard, Flag, FileText, BarChart3, Settings, Landmark, BadgeCheck, Mountain, Mail, MessageCircle } from "lucide-react";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import DashboardLayout from "./components/DashboardLayout";
import { useApp } from "./context/AppContext";

import Home from "./pages/Home";
import PlanVisits from "./pages/PlanVisits";
import ExploreSites from "./pages/ExploreSites";
import Community from "./pages/Community";
import Guides from "./pages/Guides";
import About from "./pages/About";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import SiteDetails from "./pages/SiteDetails";
import CircuitDetails from "./pages/CircuitDetails";
import GuideDetails from "./pages/GuideDetails";

import DiscussionDetails from "./pages/DiscussionDetails";
import Booking from "./pages/Booking";
import Legal from "./pages/Legal";
import Prasad from "./pages/Prasad";
import LiveDarshan from "./pages/LiveDarshan";
import Dharmashala from "./pages/Dharmashala";
import Festivals from "./pages/Festivals";
import NotFound from "./pages/NotFound";
import PaymentResult from "./pages/PaymentResult";
import ManagerApply from "./pages/dashboard/ManagerApply";
import { ManagerWelcome } from "./pages/dashboard/ManagerWelcome";
import Messages from "./pages/dashboard/Messages";
import BookingDetail from "./pages/dashboard/BookingDetail";
import Account from "./pages/dashboard/Account";
import { PilgrimTours, AdminTours } from "./pages/dashboard/Tours";
import Notifications from "./pages/dashboard/Notifications";
import * as P from "./pages/dashboard/Pilgrim";
import * as M from "./pages/dashboard/Manager";
import * as A from "./pages/dashboard/Admin";
import * as G from "./pages/dashboard/Guide";

const pilgrimNav = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard }, { to: "/dashboard/bookings", label: "My Bookings", icon: CalendarCheck },
  { to: "/dashboard/tours", label: "Tour Requests", icon: Mountain }, { to: "/dashboard/saved", label: "Saved Sites", icon: Heart }, { to: "/dashboard/itineraries", label: "Itineraries", icon: Map },
  { to: "/dashboard/activity", label: "Community", icon: MessageSquare }, { to: "/dashboard/reviews", label: "My Reviews", icon: Star },
  { to: "/dashboard/messages", label: "Messages", icon: MessageCircle }, { to: "/dashboard/notifications", label: "Notifications", icon: Bell }, { to: "/dashboard/profile", label: "Profile", icon: User },
];
const managerNav = [
  { to: "/manager", label: "Overview", icon: LayoutDashboard }, { to: "/manager/site", label: "Site Profile", icon: Building2 },
  { to: "/manager/services", label: "Services & Pricing", icon: ListChecks }, { to: "/manager/bookings", label: "Bookings", icon: CalendarCheck },
  { to: "/manager/availability", label: "Availability", icon: Calendar }, { to: "/manager/team", label: "Priests & Guides", icon: Users },
  { to: "/manager/reviews", label: "Reviews", icon: Star }, { to: "/manager/earnings", label: "Earnings", icon: Wallet },
  { to: "/manager/messages", label: "Messages", icon: MessageCircle }, { to: "/manager/notifications", label: "Notifications", icon: Bell }, { to: "/manager/account", label: "Account", icon: User },
];
// A Site Manager without an approved site sees the same menu plus "List Your Site".
const applicantNav = [managerNav[0], { to: "/manager/apply", label: "List Your Site", icon: Landmark }, ...managerNav.slice(1)];
// Before the site is approved the real pages still show, empty and switched off, with a note on top.
function SiteGate() {
  const { user } = useApp();
  if (user?.siteId) return <Outlet />;
  return <>
    <div className="x-note"><Landmark size={16} /><span>Your site is not listed yet, so this page is empty for now. <Link to="/manager/apply">List your site</Link> and it switches on once an admin approves it.</span></div>
    <fieldset className="x-locked" disabled><Outlet /></fieldset>
  </>;
}
const guideNav = [
  { to: "/guide", label: "Overview", icon: LayoutDashboard }, { to: "/guide/requests", label: "Requests", icon: CalendarCheck }, { to: "/guide/inquiries", label: "Inquiries", icon: Mail }, { to: "/guide/messages", label: "Messages", icon: MessageCircle },
  { to: "/guide/questions", label: "Scholar Questions", icon: MessageSquare }, { to: "/guide/profile", label: "Guide Profile", icon: BadgeCheck }, { to: "/guide/notifications", label: "Notifications", icon: Bell },
  { to: "/guide/account", label: "Account", icon: User },
];
const adminNav = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard }, { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/sites", label: "Site Approvals", icon: Landmark }, { to: "/admin/guides", label: "Guide Verification", icon: BadgeCheck },
  { to: "/admin/bookings", label: "Bookings & Payments", icon: CreditCard }, { to: "/admin/tours", label: "Tour Requests", icon: Mountain }, { to: "/admin/moderation", label: "Moderation", icon: Flag },
  { to: "/admin/content", label: "Content", icon: FileText }, { to: "/admin/reports", label: "Reports", icon: BarChart3 },
  { to: "/admin/settings", label: "Settings & Audit", icon: Settings }, { to: "/admin/notifications", label: "Notifications", icon: Bell }, { to: "/admin/account", label: "Account", icon: User },
];

function App() {
  const { pathname } = useLocation();
  const { toasts, db, user } = useApp();
  const inDash = /^\/(dashboard|manager|admin|guide)(\/|$)/.test(pathname);
  return (
    <>
      {!inDash && <Navbar />}
      {db.settings.maintenance && !inDash && <div className="x-err" style={{ margin: 0, borderRadius: 0, textAlign: "center" }}>Maintenance mode is on. New bookings are paused.</div>}
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/plan-visits" element={<PlanVisits />} />
          <Route path="/explore-sites" element={<ExploreSites />} />
          <Route path="/community" element={<Community />} />
          <Route path="/community/:id" element={<DiscussionDetails />} />
          <Route path="/guides" element={<Guides />} />
          <Route path="/guides/register" element={<Navigate to="/register?type=guide" replace />} />
          <Route path="/guides/:id" element={<GuideDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/book" element={<Booking />} />
          <Route path="/prasad" element={<Prasad />} />
          <Route path="/live" element={<LiveDarshan />} />
          <Route path="/dharmashala" element={<Dharmashala />} />
          <Route path="/festivals" element={<Festivals />} />
          <Route path="/payment/success" element={<PaymentResult status="success" />} />
          <Route path="/payment/failed" element={<PaymentResult status="failed" />} />
          <Route path="/sites/register" element={<Navigate to="/register?type=manager" replace />} />
          <Route path="/site/:id" element={<SiteDetails />} />
          <Route path="/circuit/:id" element={<CircuitDetails />} />
          <Route path="/faq" element={<Legal page="faq" />} />
          <Route path="/help" element={<Legal page="help" />} />
          <Route path="/terms" element={<Legal page="terms" />} />
          <Route path="/privacy" element={<Legal page="privacy" />} />
          <Route path="/cookies" element={<Legal page="cookies" />} />

          <Route path="/dashboard" element={<DashboardLayout role="pilgrim" title="Pilgrim Dashboard" items={pilgrimNav} />}>
            <Route index element={<P.PilgrimHome />} /><Route path="bookings" element={<P.PilgrimBookings />} /><Route path="bookings/:id" element={<BookingDetail />} /><Route path="tours" element={<PilgrimTours />} /><Route path="saved" element={<P.PilgrimSaved />} />
            <Route path="itineraries" element={<P.PilgrimItineraries />} /><Route path="activity" element={<P.PilgrimActivity />} /><Route path="reviews" element={<P.PilgrimReviews />} />
            <Route path="messages" element={<Messages />} /><Route path="notifications" element={<Notifications role="pilgrim" />} /><Route path="profile" element={<P.PilgrimProfile />} />
          </Route>
          <Route path="/manager" element={<DashboardLayout role="manager" title="Site Manager" items={user?.siteId ? managerNav : applicantNav} />}>
            <Route index element={user?.siteId ? <M.ManagerHome /> : <ManagerWelcome />} /><Route path="account" element={<Account />} />
            <Route path="apply" element={user?.siteId ? <Navigate to="/manager" replace /> : <ManagerApply />} />
            <Route path="messages" element={<Messages />} /><Route path="notifications" element={<Notifications role="manager" />} />
            <Route element={<SiteGate />}>
              <Route path="site" element={<M.ManagerSiteProfile />} /><Route path="services" element={<M.ManagerServices />} />
              <Route path="bookings" element={<M.ManagerBookings />} /><Route path="availability" element={<M.ManagerAvailability />} /><Route path="team" element={<M.ManagerTeam />} />
              <Route path="reviews" element={<M.ManagerReviews />} /><Route path="earnings" element={<M.ManagerEarnings />} />
            </Route>
          </Route>
          <Route path="/guide" element={<DashboardLayout role="guide" title="Guide Dashboard" items={guideNav} />}>
            <Route index element={<G.GuideHome />} /><Route path="requests" element={<G.GuideRequests />} /><Route path="inquiries" element={<G.GuideMessages />} /><Route path="messages" element={<Messages />} /><Route path="questions" element={<G.GuideQuestions />} /><Route path="profile" element={<G.GuideProfile />} />
            <Route path="notifications" element={<Notifications role="guide" />} /><Route path="account" element={<Account />} />
          </Route>
          <Route path="/admin" element={<DashboardLayout role="admin" title="Admin Console" items={adminNav} />}>
            <Route index element={<A.AdminHome />} /><Route path="users" element={<A.AdminUsers />} /><Route path="sites" element={<A.AdminSites />} /><Route path="guides" element={<A.AdminGuides />} />
            <Route path="bookings" element={<A.AdminBookings />} /><Route path="tours" element={<AdminTours />} /><Route path="moderation" element={<A.AdminModeration />} /><Route path="content" element={<A.AdminContent />} />
            <Route path="reports" element={<A.AdminReports />} /><Route path="settings" element={<A.AdminSettings />} /><Route path="notifications" element={<Notifications role="admin" />} /><Route path="account" element={<Account />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!inDash && <Footer />}
      <div className="x-toasts" aria-live="polite">{toasts.map((t) => <div className="x-toast" key={t.id}>{t.msg}</div>)}</div>
    </>
  );
}

export default App;
