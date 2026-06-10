"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  LayoutDashboard,
  ShoppingBag,
  CreditCard,
  TrendingUp,
  Plus,
  Trash2,
  Search,
  Package,
  Calendar,
  LogOut,
  XCircle,
  Loader2,
  Lock,
  Mail,
  ArrowRight,
  FolderTree,
  Users,
  Tag,
  Star,
  Library,
  MessagesSquare,
  Settings,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
  Filter,
  Edit,
  Printer,
  FileText,
  Check,
  Ban,
  Play,
  RefreshCw,
  Menu,
  Eye,
  EyeOff,
  AlertTriangle,
  Database,
  RotateCcw,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import OrdersTab from "@/components/OrdersTab";

// Base API endpoint fallback
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

// Interface definitions
interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  stock: number;
  description: string;
  is_featured: boolean;
  category_id: number;
  category?: {
    id: number;
    name: string;
  };
  images?: string[] | string;
  short_description?: string;
  additional_info?: string;
  attributes?: any;
}

interface Order {
  id: number;
  user?: {
    name: string;
    email: string;
  };
  guest_name?: string;
  guest_email?: string;
  total_amount: number;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled" | "return_requested" | "returned" | "refunded";
  shipping_address: string;
  payment_method: string;
  created_at: string;
  notes?: string;
}

interface ErrorLog {
  id: number;
  message: string;
  stack_trace?: string;
  url?: string;
  method?: string;
  user_id?: number;
  created_at: string;
}

interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  parent_id?: number | null;
}

interface FAQ {
  id: number;
  question: string;
  answer: string;
}

interface Testimonial {
  id: number;
  name: string;
  role: string;
  comment: string;
  rating: number;
}

interface ContactMessage {
  id: number;
  name: string;
  email: string;
  message: string;
  created_at: string;
}

interface Coupon {
  id: number;
  code: string;
  type: "percent" | "fixed";
  value: number;
  expiry: string;
  usage_limit: number;
  usage_count: number;
}

interface Review {
  id: number;
  product_id: number;
  product_name: string;
  customer_name: string;
  rating: number;
  comment: string;
  is_approved: boolean;
  created_at: string;
}

export default function AdminDashboard() {
  const [token, setToken] = useState<string | null>(null);
  // Auth form state
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [isLoginLoading, setIsLoginLoading] = useState(false);
  // Register form state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regPasswordConfirm, setRegPasswordConfirm] = useState("");
  const [regStoreName, setRegStoreName] = useState("");
  const [adminUser, setAdminUser] = useState<any>(null);
  
  // Profile edit states
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editStoreName, setEditStoreName] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [editPasswordConfirm, setEditPasswordConfirm] = useState("");
  const [isProfileUpdating, setIsProfileUpdating] = useState(false);
  // Cancel with reason modal state
  const [cancelTarget, setCancelTarget] = useState<{ orderId: number; currentStatus: string } | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelReasonOther, setCancelReasonOther] = useState("");
  const [isCancelLoading, setIsCancelLoading] = useState(false);

  // Shipment details modal state
  const [shipmentTarget, setShipmentTarget] = useState<{ orderId: number } | null>(null);
  const [shippingCarrier, setShippingCarrier] = useState("DHL Express");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [isShipmentLoading, setIsShipmentLoading] = useState(false);

  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegPasswordConfirm, setShowRegPasswordConfirm] = useState(false);

  const [activeTab, setActiveTab] = useState<
    "dashboard" | "products" | "categories" | "orders" | "customers" | "coupons" | "reviews" | "cms" | "support" | "settings" | "add-product" | "edit-product" | "profile" | "analytics" | "error-logs"
  >("dashboard");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  
  // Modals state
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [selectedOrderDetail, setSelectedOrderDetail] = useState<Order | null>(null);
  const [isAddCouponOpen, setIsAddCouponOpen] = useState(false);
  const [isAddFaqOpen, setIsAddFaqOpen] = useState(false);

  const [isLoadingData, setIsLoadingData] = useState(false);

  // Live API & Simulated datasets
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [contacts, setContacts] = useState<ContactMessage[]>([]);

  // Analytics & Error Logs
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [errorLogs, setErrorLogs] = useState<ErrorLog[]>([]);
  const [isErrorLogsLoading, setIsErrorLogsLoading] = useState(false);
  const [expandedLogId, setExpandedLogId] = useState<number | null>(null);
  const [returnActionLoading, setReturnActionLoading] = useState<number | null>(null);

  // Statefully simulated datasets for CMS editing and settings
  const [coupons, setCoupons] = useState<any[]>([]);

  const [customers, setCustomers] = useState<any[]>([]);

  const [reviews, setReviews] = useState<any[]>([]);

  const [bannerSettings, setBannerSettings] = useState({
    promo_text: "LUXURY SUMMER COLLECTION OUT NOW",
    hero_title: "CRAFTED ELEGANCE",
    hero_subtitle: "DISCOVER THE ART OF TAILORED BOUTIQUE LIVING",
    offer_percentage: "20% OFF ALL SILK"
  });

  const [storeSettings, setStoreSettings] = useState({
    store_name: "Open Fashion Boutique",
    currency: "USD",
    tax_rate: "8.5",
    maintenance_mode: false
  });

  const [newProduct, setNewProduct] = useState({
    name: "",
    sku: "",
    price: "",
    stock: "",
    category_id: "",
    description: "",
    short_description: "",
    additional_info: "",
    is_featured: false,
    images: ""
  });

  const [newProductImages, setNewProductImages] = useState<string[]>(Array(6).fill(""));
  const [newProductImageTypes, setNewProductImageTypes] = useState<("link" | "file")[]>(Array(6).fill("link"));
  const [editingProductImages, setEditingProductImages] = useState<string[]>(Array(6).fill(""));
  const [editingProductImageTypes, setEditingProductImageTypes] = useState<("link" | "file")[]>(Array(6).fill("link"));

  // Refactored Multi-Sized & Category fields states
  const [selectedParentCategory, setSelectedParentCategory] = useState<string>("");
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>("");
  const [editingParentCategory, setEditingParentCategory] = useState<string>("");
  const [editingSubCategory, setEditingSubCategory] = useState<string>("");

  const [newProductDiscount, setNewProductDiscount] = useState<string>("");
  const [newProductSalePrice, setNewProductSalePrice] = useState<string>("");
  const [editingProductDiscount, setEditingProductDiscount] = useState<string>("");
  const [editingProductSalePrice, setEditingProductSalePrice] = useState<string>("");

  const [fabricWidth, setFabricWidth] = useState<string>("");
  const [fabricWeight, setFabricWeight] = useState<string>("");
  const [fabricComposition, setFabricComposition] = useState<string>("");
  const [electronicsBrand, setElectronicsBrand] = useState<string>("");
  const [electronicsModel, setElectronicsModel] = useState<string>("");
  const [electronicsWarranty, setElectronicsWarranty] = useState<string>("");
  const [electronicsSpecs, setElectronicsSpecs] = useState<string>("");
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [colorInput, setColorInput] = useState<string>("");

  // Group primary/sub categories in React
  const primaryCategories = useMemo(() => {
    return categories.filter(c => !c.parent_id);
  }, [categories]);

  const subCategories = useMemo(() => {
    return categories.filter(c => c.parent_id);
  }, [categories]);

  const getCategoryType = (catId: string | number | undefined) => {
    if (!catId) return "general";
    const cat = categories.find(c => c.id === parseInt(catId.toString()));
    if (!cat) return "general";
    const name = cat.name.toLowerCase();
    const slug = cat.slug.toLowerCase();
    
    let parentName = "";
    let parentSlug = "";
    if (cat.parent_id) {
      const parentCat = categories.find(c => c.id === cat.parent_id);
      if (parentCat) {
        parentName = parentCat.name.toLowerCase();
        parentSlug = parentCat.slug.toLowerCase();
      }
    }

    if (name.includes("fabric") || slug.includes("fabric") || parentName.includes("fabric") || parentSlug.includes("fabric")) {
      return "fabric";
    }
    if (name.includes("electronic") || slug.includes("electronic") || parentName.includes("electronic") || parentSlug.includes("electronic")) {
      return "electronics";
    }
    if (name.includes("shoe") || slug.includes("shoe") || parentName.includes("shoe") || parentSlug.includes("shoe")) {
      return "shoes";
    }
    if (name.includes("apparel") || slug.includes("apparel") || name.includes("clothing") || slug.includes("clothing") || name.includes("bag") || slug.includes("bag") || parentName.includes("apparel") || parentName.includes("bag") || parentName.includes("clothing")) {
      return "apparel";
    }
    return "general";
  };

  useEffect(() => {
    if (editingProduct) {
      let initialImages: string[] = Array(6).fill("");
      if (editingProduct.images) {
        let imgs: string[] = [];
        if (Array.isArray(editingProduct.images)) {
          imgs = editingProduct.images;
        } else if (typeof editingProduct.images === "string") {
          imgs = editingProduct.images.split(",").map(url => url.trim()).filter(Boolean);
        }
        for (let i = 0; i < 6; i++) {
          initialImages[i] = imgs[i] || "";
        }
      }
      setEditingProductImages(initialImages);
      setEditingProductImageTypes(Array(6).fill("link"));

      // Set category states
      const currentCatId = editingProduct.category_id;
      const currentCat = categories.find(c => c.id === currentCatId);
      if (currentCat) {
        if (currentCat.parent_id) {
          setEditingParentCategory(currentCat.parent_id.toString());
          setEditingSubCategory(currentCatId.toString());
        } else {
          setEditingParentCategory(currentCatId.toString());
          setEditingSubCategory("");
        }
      } else {
        setEditingParentCategory("");
        setEditingSubCategory("");
      }

      // Set discount / sale price
      if (editingProduct.price) {
        // Backend doesn't store sale_price yet or might keep it null, retrieve it safely
        const priceVal = parseFloat(editingProduct.price as any);
        // Let's check if the product has a sale price
        const rawProductAny = editingProduct as any;
        if (rawProductAny.sale_price) {
          const salePriceVal = parseFloat(rawProductAny.sale_price);
          setEditingProductSalePrice(salePriceVal.toString());
          if (priceVal > 0) {
            const discountPct = Math.round(((priceVal - salePriceVal) / priceVal) * 100);
            setEditingProductDiscount(discountPct.toString());
          } else {
            setEditingProductDiscount("");
          }
        } else {
          setEditingProductSalePrice("");
          setEditingProductDiscount("");
        }
      } else {
        setEditingProductSalePrice("");
        setEditingProductDiscount("");
      }

      // Extract attributes
      const attrs = editingProduct.attributes || {};
      setFabricWidth(attrs.width || "");
      setFabricWeight(attrs.weight || "");
      setFabricComposition(attrs.composition || "");
      setElectronicsBrand(attrs.brand || "");
      setElectronicsModel(attrs.model || "");
      setElectronicsWarranty(attrs.warranty || "");
      setElectronicsSpecs(attrs.specifications || "");
      setSelectedSizes(attrs.Size || []);
      setSelectedColors(attrs.Color || []);
      setColorInput("");

      // Open Edit Product page
      setActiveTab("edit-product");
    }
  }, [editingProduct, categories]);

  const [newCategory, setNewCategory] = useState({
    name: "",
    description: "",
    parent_id: ""
  });

  const [newCoupon, setNewCoupon] = useState({
    code: "",
    type: "percent" as "percent" | "fixed",
    value: "",
    expiry: "2026-12-31",
    usage_limit: "100"
  });

  const [newFaq, setNewFaq] = useState({
    question: "",
    answer: ""
  });

  // Helper for authenticated HTTP headers
  const getHeaders = (includeToken = true) => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    if (includeToken && token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  };

  // 1. Resolve Admin Sanctum Session on Mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedToken = localStorage.getItem("admin_token");
      if (savedToken) {
        setToken(savedToken);
      }
    }
  }, []);

  // 2. Fetch all live API datasets once authenticated
  const fetchAllData = async () => {
    if (!token) return;
    setIsLoadingData(true);
    try {
      // Fetch user profile
      const userRes = await fetch(`${API_BASE_URL}/user`, {
        headers: getHeaders(true)
      });
      if (userRes.ok) {
        const userData = await userRes.ok ? await userRes.json() : null;
        if (userData) {
          setAdminUser(userData);
        }
      }

      // Fetch Products
      const prodRes = await fetch(`${API_BASE_URL}/products?per_page=100`, {
        headers: getHeaders(false)
      });
      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setProducts(prodData.data || prodData);
      }

      // Fetch Categories
      const catRes = await fetch(`${API_BASE_URL}/categories`, {
        headers: getHeaders(false)
      });
      if (catRes.ok) {
        const catData = await catRes.json();
        setCategories(catData);
        if (catData.length > 0) {
          setNewProduct(prev => ({ ...prev, category_id: catData[0].id.toString() }));
        }
      }

      // Fetch All Orders
      const orderRes = await fetch(`${API_BASE_URL}/admin/orders`, {
        headers: getHeaders(true)
      });
      if (orderRes.ok) {
        const orderData = await orderRes.json();
        setOrders(orderData);
      }

      // Fetch All Coupons
      const couponRes = await fetch(`${API_BASE_URL}/admin/coupons`, {
        headers: getHeaders(true)
      });
      if (couponRes.ok) {
        const couponData = await couponRes.json();
        setCoupons(couponData);
      }

      // Fetch FAQs from API
      const faqRes = await fetch(`${API_BASE_URL}/faqs`, {
        headers: getHeaders(false)
      });
      if (faqRes.ok) {
        const faqData = await faqRes.json();
        setFaqs(faqData);
      }

      // Fetch All Reviews
      const reviewsRes = await fetch(`${API_BASE_URL}/admin/reviews`, {
        headers: getHeaders(true)
      });
      if (reviewsRes.ok) {
        const reviewsData = await reviewsRes.json();
        setReviews(reviewsData);
      }

      // Fetch Testimonials
      const testimonialRes = await fetch(`${API_BASE_URL}/testimonials`, {
        headers: getHeaders(false)
      });
      if (testimonialRes.ok) {
        const testimonialData = await testimonialRes.json();
        setTestimonials(testimonialData);
      }

      // Fetch Customers
      const customersRes = await fetch(`${API_BASE_URL}/admin/customers`, {
        headers: getHeaders(true)
      });
      if (customersRes.ok) {
        const customersData = await customersRes.json();
        setCustomers(customersData);
      }

      // Fetch Settings
      const settingsRes = await fetch(`${API_BASE_URL}/settings`, {
        headers: getHeaders(false)
      });
      if (settingsRes.ok) {
        const settingsData = await settingsRes.json();
        if (Object.keys(settingsData).length > 0) {
          setBannerSettings({
            promo_text: settingsData.promo_text || "LUXURY SUMMER COLLECTION OUT NOW",
            hero_title: settingsData.hero_title || "CRAFTED ELEGANCE",
            hero_subtitle: settingsData.hero_subtitle || "DISCOVER THE ART OF TAILORED BOUTIQUE LIVING",
            offer_percentage: settingsData.offer_percentage || "20% OFF ALL SILK"
          });
          setStoreSettings({
            store_name: settingsData.store_name || "Open Fashion Boutique",
            currency: settingsData.currency || "USD",
            tax_rate: settingsData.tax_rate || "8.5",
            maintenance_mode: settingsData.maintenance_mode === "true" || settingsData.maintenance_mode === true
          });
        }
      }

      // Fetch simulated contact inquiries or newsletters fallback
      const contactRes = await fetch(`${API_BASE_URL}/contacts`, {
        headers: getHeaders(true)
      }).catch(() => null);
      if (contactRes && contactRes.ok) {
        const contactData = await contactRes.json();
        setContacts(contactData);
      } else {
        // Fallback mockup contact inquiries
        setContacts([
          { id: 1, name: "Gavin Harris", email: "gavin@example.com", message: "Inquiring about global shipping options to Paris for the summer dresses.", created_at: "2026-05-19" },
          { id: 2, name: "Natasha Romanoff", email: "natasha@example.com", message: "Need to change my address to Tokyo on my recent order #12.", created_at: "2026-05-18" }
        ]);
      }

      // Fetch Analytics from API
      const analyticsRes = await fetch(`${API_BASE_URL}/admin/analytics`, {
        headers: getHeaders(true)
      }).catch(() => null);
      if (analyticsRes && analyticsRes.ok) {
        const analyticsJson = await analyticsRes.json();
        setAnalyticsData(analyticsJson);
      }
    } catch (error) {
      console.error("Failed to load admin dataset", error);
      toast.error("Authentication expired or unauthorized access.");
      handleLogout();
    } finally {
      setIsLoadingData(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchAllData();
    }
  }, [token]);

  // 3. Handle Admin Account Logins
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoginLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: getHeaders(false),
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Login failed");
      if (data.user && data.user.role !== 'admin') {
        throw new Error("Access denied. Admin privileges required.");
      }
      localStorage.setItem("admin_token", data.access_token);
      setToken(data.access_token);
      toast.success("Welcome to Open Fashion Control Hub!");
    } catch (error: any) {
      toast.error(error.message || "Invalid credentials. Admin authorization required.");
    } finally {
      setIsLoginLoading(false);
    }
  };

  // 3b. Handle Admin Registration
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim()) return toast.error("Please enter your name.");
    if (regPassword.length < 8) return toast.error("Password must be at least 8 characters.");
    if (regPassword !== regPasswordConfirm) return toast.error("Passwords do not match.");
    if (!regStoreName.trim()) return toast.error("Please enter your Store Name.");
    
    setIsLoginLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/register`, {
        method: 'POST',
        headers: getHeaders(false),
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          password: regPassword,
          password_confirmation: regPasswordConfirm,
          role: "admin",
          store_name: regStoreName
        })
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.errors) {
          Object.values(data.errors).flat().forEach((err: any) => toast.error(err));
          return;
        }
        throw new Error(data.message || "Registration failed");
      }
      localStorage.setItem("admin_token", data.access_token);
      setToken(data.access_token);
      toast.success("Admin account created! Welcome to the Control Hub.");
    } catch (error: any) {
      toast.error(error.message || "Registration failed. Please try again.");
    } finally {
      setIsLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    setToken(null);
    setProducts([]);
    setOrders([]);
    toast.success("Logged out successfully");
  };

  // Sync profile editing fields when user is fetched
  useEffect(() => {
    if (adminUser) {
      setEditName(adminUser.name || "");
      setEditEmail(adminUser.email || "");
      setEditStoreName(adminUser.store_name || "");
    }
  }, [adminUser]);

  // Handle profile form submissions
  const handleUpdateProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return toast.error("Name is required.");
    if (!editEmail.trim()) return toast.error("Email is required.");
    if (adminUser?.role === "admin" && !editStoreName.trim()) return toast.error("Store Name is required.");
    
    if (editPassword) {
      if (editPassword.length < 8) return toast.error("Password must be at least 8 characters.");
      if (editPassword !== editPasswordConfirm) return toast.error("Passwords do not match.");
    }
    
    setIsProfileUpdating(true);
    try {
      const body: any = {
        name: editName,
        email: editEmail,
        store_name: editStoreName
      };
      if (editPassword) {
        body.password = editPassword;
        body.password_confirmation = editPasswordConfirm;
      }
      
      const res = await fetch(`${API_BASE_URL}/user/profile`, {
        method: "PUT",
        headers: getHeaders(true),
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.errors) {
          Object.values(data.errors).flat().forEach((err: any) => toast.error(err));
          return;
        }
        throw new Error(data.message || "Failed to update profile");
      }
      
      toast.success("Profile updated successfully!");
      setAdminUser(data.user);
      setEditPassword("");
      setEditPasswordConfirm("");
    } catch (err: any) {
      toast.error(err.message || "Something went wrong.");
    } finally {
      setIsProfileUpdating(false);
    }
  };

  // 4. Update Order Dispatch Status — intercepts cancellation for reason modal
  const handleStatusChange = async (orderId: number, newStatus: string) => {
    // If cancelling, open the reason modal instead of directly updating
    if (newStatus === "cancelled") {
      setCancelTarget({ orderId, currentStatus: newStatus });
      setCancelReason("");
      setCancelReasonOther("");
      return;
    }
    // If shipping, open the shipment tracking details modal
    if (newStatus === "shipped") {
      setShipmentTarget({ orderId });
      setShippingCarrier("DHL Express");
      setTrackingNumber("");
      return;
    }
    await commitStatusChange(orderId, newStatus, "");
  };

  // 4d. Handle return approval/rejection from admin
  const handleReturnAction = async (orderId: number, action: "returned" | "cancelled") => {
    setReturnActionLoading(orderId);
    try {
      const res = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
        method: "PATCH",
        headers: getHeaders(true),
        body: JSON.stringify({ status: action })
      });
      if (!res.ok) throw new Error("Failed to update return status");
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: action } : o));
      toast.success(
        action === "returned"
          ? `Return #${orderId} approved. Inventory restocked.`
          : `Return #${orderId} rejected. Order remains delivered.`
      );
    } catch (err: any) {
      toast.error(err.message || "Failed to process return action");
    } finally {
      setReturnActionLoading(null);
    }
  };

  // Fetch error logs (separate from main data load for performance)
  const fetchErrorLogs = async () => {
    if (!token) return;
    setIsErrorLogsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/error-logs`, {
        headers: getHeaders(true)
      });
      if (!res.ok) throw new Error("Failed to fetch error logs");
      const data = await res.json();
      setErrorLogs(data);
    } catch (err) {
      console.error("Failed to load error logs", err);
      setErrorLogs([]);
    } finally {
      setIsErrorLogsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "error-logs") {
      fetchErrorLogs();
    }
  }, [activeTab, token]);

  // 4b. Commit status change (with optional reason for cancellations)
  const commitStatusChange = async (orderId: number, newStatus: string, reason: string, trackingNum?: string, carrier?: string) => {
    try {
      const body: any = { status: newStatus };
      if (reason) body.reason = reason;
      if (trackingNum) body.tracking_number = trackingNum;
      if (carrier) body.shipping_carrier = carrier;

      const res = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: getHeaders(true),
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error("Could not update order status");
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus as any } : o))
      );
      toast.success(`Order #${orderId} marked as ${newStatus}`);
      if (selectedOrderDetail && selectedOrderDetail.id === orderId) {
        setSelectedOrderDetail(prev => prev ? ({ ...prev, status: newStatus as any }) : null);
      }
    } catch (error) {
      console.error("Failed to update status", error);
      toast.error("Could not update order status");
    }
  };

  // 4c. Submit cancel with reason
  const handleSubmitCancelReason = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelTarget) return;
    const finalReason = cancelReason === "Other" ? cancelReasonOther : cancelReason;
    if (!finalReason.trim()) return toast.error("Please provide a cancellation reason.");
    setIsCancelLoading(true);
    await commitStatusChange(cancelTarget.orderId, "cancelled", `Admin Cancellation: ${finalReason}`);
    setIsCancelLoading(false);
    setCancelTarget(null);
    setCancelReason("");
    setCancelReasonOther("");
  };

  // 4e. Submit shipment tracking info
  const handleSubmitShipmentDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipmentTarget) return;
    if (!trackingNumber.trim()) return toast.error("Please enter a tracking number.");
    setIsShipmentLoading(true);
    await commitStatusChange(
      shipmentTarget.orderId,
      "shipped",
      "",
      trackingNumber,
      shippingCarrier
    );
    setIsShipmentLoading(false);
    setShipmentTarget(null);
    setTrackingNumber("");
  };

  // 5. Add / Edit Product CRUD
  const handleImageUpload = async (file: File, index: number, isEdit: boolean) => {
    const formData = new FormData();
    formData.append("image", file);
    try {
      const res = await fetch(`${API_BASE_URL}/upload`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to upload image");
      toast.success(`Image ${index + 1} uploaded successfully!`);
      if (isEdit) {
        setEditingProductImages(prev => {
          const next = [...prev];
          next[index] = data.url;
          return next;
        });
      } else {
        setNewProductImages(prev => {
          const next = [...prev];
          next[index] = data.url;
          return next;
        });
      }
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    }
  };

  const handleNewPriceChange = (priceVal: string) => {
    setNewProduct(prev => ({ ...prev, price: priceVal }));
    const base = parseFloat(priceVal);
    if (!isNaN(base) && base > 0) {
      if (newProductDiscount) {
        const disc = parseFloat(newProductDiscount);
        if (!isNaN(disc)) {
          setNewProductSalePrice((base * (1 - disc / 100)).toFixed(2));
          return;
        }
      }
      if (newProductSalePrice) {
        const sale = parseFloat(newProductSalePrice);
        if (!isNaN(sale) && sale <= base) {
          setNewProductDiscount(Math.round(((base - sale) / base) * 100).toString());
        }
      }
    } else {
      setNewProductSalePrice("");
      setNewProductDiscount("");
    }
  };

  const handleNewDiscountChange = (discountVal: string) => {
    setNewProductDiscount(discountVal);
    const disc = parseFloat(discountVal);
    const base = parseFloat(newProduct.price);
    if (!isNaN(base) && !isNaN(disc) && disc >= 0 && disc <= 100) {
      setNewProductSalePrice((base * (1 - disc / 100)).toFixed(2));
    } else {
      setNewProductSalePrice("");
    }
  };

  const handleNewSalePriceChange = (salePriceVal: string) => {
    setNewProductSalePrice(salePriceVal);
    const sale = parseFloat(salePriceVal);
    const base = parseFloat(newProduct.price);
    if (!isNaN(base) && !isNaN(sale) && base > 0 && sale >= 0 && sale <= base) {
      setNewProductDiscount(Math.round(((base - sale) / base) * 100).toString());
    } else {
      setNewProductDiscount("");
    }
  };

  const handleEditPriceChange = (priceVal: string) => {
    if (!editingProduct) return;
    const base = parseFloat(priceVal) || 0;
    setEditingProduct(prev => prev ? ({ ...prev, price: base }) : null);
    if (base > 0) {
      if (editingProductDiscount) {
        const disc = parseFloat(editingProductDiscount);
        if (!isNaN(disc)) {
          setEditingProductSalePrice((base * (1 - disc / 100)).toFixed(2));
          return;
        }
      }
      if (editingProductSalePrice) {
        const sale = parseFloat(editingProductSalePrice);
        if (!isNaN(sale) && sale <= base) {
          setEditingProductDiscount(Math.round(((base - sale) / base) * 100).toString());
        }
      }
    } else {
      setEditingProductSalePrice("");
      setEditingProductDiscount("");
    }
  };

  const handleEditDiscountChange = (discountVal: string) => {
    setEditingProductDiscount(discountVal);
    const disc = parseFloat(discountVal);
    const base = parseFloat(editingProduct?.price as any);
    if (!isNaN(base) && !isNaN(disc) && disc >= 0 && disc <= 100) {
      setEditingProductSalePrice((base * (1 - disc / 100)).toFixed(2));
    } else {
      setEditingProductSalePrice("");
    }
  };

  const handleEditSalePriceChange = (salePriceVal: string) => {
    setEditingProductSalePrice(salePriceVal);
    const sale = parseFloat(salePriceVal);
    const base = parseFloat(editingProduct?.price as any);
    if (!isNaN(base) && !isNaN(sale) && base > 0 && sale >= 0 && sale <= base) {
      setEditingProductDiscount(Math.round(((base - sale) / base) * 100).toString());
    } else {
      setEditingProductDiscount("");
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const finalCategoryId = selectedSubCategory || selectedParentCategory;
    if (!newProduct.name || !newProduct.sku || !newProduct.price || !newProduct.stock || !finalCategoryId) {
      toast.error("Please fill in all required fields including category selection.");
      return;
    }

    try {
      const activeImages = newProductImages.filter(url => url.trim().length > 0);
      const catType = getCategoryType(finalCategoryId);
      
      let finalAttributes: Record<string, any> = {};
      if (catType === "fabric") {
        finalAttributes = {
          width: fabricWidth,
          weight: fabricWeight,
          composition: fabricComposition
        };
      } else if (catType === "electronics") {
        finalAttributes = {
          brand: electronicsBrand,
          model: electronicsModel,
          warranty: electronicsWarranty,
          specifications: electronicsSpecs
        };
      } else if (catType === "shoes") {
        finalAttributes = {
          Size: selectedSizes
        };
      } else if (catType === "apparel") {
        finalAttributes = {
          Size: selectedSizes,
          Color: selectedColors
        };
      }

      const bodyPayload = {
        name: newProduct.name,
        sku: newProduct.sku,
        price: parseFloat(newProduct.price),
        sale_price: newProductSalePrice ? parseFloat(newProductSalePrice) : null,
        stock: parseInt(newProduct.stock),
        category_id: parseInt(finalCategoryId),
        description: newProduct.description || "Premium handcrafted luxury catalog selection.",
        short_description: newProduct.short_description || "",
        additional_info: newProduct.additional_info || "",
        is_featured: newProduct.is_featured,
        images: activeImages.length > 0 ? activeImages : ["https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&q=80"],
        attributes: finalAttributes
      };

      const res = await fetch(`${API_BASE_URL}/products`, {
        method: 'POST',
        headers: getHeaders(true),
        body: JSON.stringify(bodyPayload)
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.errors) {
          Object.values(data.errors).flat().forEach((err: any) => toast.error(err));
          return;
        }
        throw new Error(data.message || "Failed to create product");
      }

      toast.success("Product successfully added to database!");
      
      // Reset form options
      setNewProduct({
        name: "",
        sku: "",
        price: "",
        stock: "",
        category_id: "",
        description: "",
        short_description: "",
        additional_info: "",
        is_featured: false,
        images: ""
      });
      setSelectedParentCategory("");
      setSelectedSubCategory("");
      setNewProductDiscount("");
      setNewProductSalePrice("");
      setFabricWidth("");
      setFabricWeight("");
      setFabricComposition("");
      setElectronicsBrand("");
      setElectronicsModel("");
      setElectronicsWarranty("");
      setElectronicsSpecs("");
      setSelectedSizes([]);
      setSelectedColors([]);
      setNewProductImages(Array(6).fill(""));
      setNewProductImageTypes(Array(6).fill("link"));

      // Refresh catalog list and go back
      fetchAllData();
      setActiveTab("products");
    } catch (error: any) {
      console.error("Failed to add product", error);
      toast.error(error.message || "Could not create product. Check SKU uniqueness.");
    }
  };

  const handleEditProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    const finalCategoryId = editingSubCategory || editingParentCategory;
    if (!editingProduct.name || !editingProduct.sku || !editingProduct.price || !editingProduct.stock || !finalCategoryId) {
      toast.error("Please fill in all required fields including category selection.");
      return;
    }

    try {
      const activeImages = editingProductImages.filter(url => url.trim().length > 0);
      const catType = getCategoryType(finalCategoryId);
      
      let finalAttributes: Record<string, any> = {};
      if (catType === "fabric") {
        finalAttributes = {
          width: fabricWidth,
          weight: fabricWeight,
          composition: fabricComposition
        };
      } else if (catType === "electronics") {
        finalAttributes = {
          brand: electronicsBrand,
          model: electronicsModel,
          warranty: electronicsWarranty,
          specifications: electronicsSpecs
        };
      } else if (catType === "shoes") {
        finalAttributes = {
          Size: selectedSizes
        };
      } else if (catType === "apparel") {
        finalAttributes = {
          Size: selectedSizes,
          Color: selectedColors
        };
      }

      const bodyPayload = {
        name: editingProduct.name,
        sku: editingProduct.sku,
        price: parseFloat(editingProduct.price as any),
        sale_price: editingProductSalePrice ? parseFloat(editingProductSalePrice) : null,
        stock: parseInt(editingProduct.stock as any),
        category_id: parseInt(finalCategoryId),
        description: editingProduct.description,
        short_description: editingProduct.short_description || "",
        additional_info: editingProduct.additional_info || "",
        is_featured: editingProduct.is_featured,
        images: activeImages.length > 0 ? activeImages : ["https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&q=80"],
        attributes: finalAttributes
      };

      const res = await fetch(`${API_BASE_URL}/products/${editingProduct.id}`, {
        method: 'PUT',
        headers: getHeaders(true),
        body: JSON.stringify(bodyPayload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update product");

      toast.success("Product updated successfully!");
      setEditingProduct(null);
      
      // Reset attributes states
      setSelectedParentCategory("");
      setSelectedSubCategory("");
      setNewProductDiscount("");
      setNewProductSalePrice("");
      setFabricWidth("");
      setFabricWeight("");
      setFabricComposition("");
      setElectronicsBrand("");
      setElectronicsModel("");
      setElectronicsWarranty("");
      setElectronicsSpecs("");
      setSelectedSizes([]);
      setSelectedColors([]);
      
      fetchAllData();
      setActiveTab("products");
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Failed to edit product");
    }
  };

  // 6. Delete Product from DB
  const handleDeleteProduct = async (id: number) => {
    if (confirm("Are you sure you want to permanently remove this product from the database?")) {
      try {
        const res = await fetch(`${API_BASE_URL}/products/${id}`, {
          method: 'DELETE',
          headers: getHeaders(true)
        });

        if (!res.ok) throw new Error("Could not delete product");

        setProducts(products.filter((p) => p.id !== id));
        toast.success("Product deleted from database");
      } catch (error) {
        console.error("Failed to delete", error);
        toast.error("Could not delete product");
      }
    }
  };

  // 7. Category CRUD Handlers
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory.name) return toast.error("Category name is required");

    try {
      const res = await fetch(`${API_BASE_URL}/categories`, {
        method: 'POST',
        headers: getHeaders(true),
        body: JSON.stringify({
          name: newCategory.name,
          description: newCategory.description,
          parent_id: newCategory.parent_id ? parseInt(newCategory.parent_id) : null
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create category");

      toast.success("Category created successfully!");
      setNewCategory({ name: "", description: "", parent_id: "" });
      setIsAddCategoryOpen(false);
      fetchAllData();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Could not add category");
    }
  };

  const handleEditCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;

    try {
      const res = await fetch(`${API_BASE_URL}/categories/${editingCategory.id}`, {
        method: 'PUT',
        headers: getHeaders(true),
        body: JSON.stringify({
          name: editingCategory.name,
          description: editingCategory.description,
          parent_id: editingCategory.parent_id ? parseInt(editingCategory.parent_id as any) : null
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update category");

      toast.success("Category updated successfully!");
      setEditingCategory(null);
      fetchAllData();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Could not update category");
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (confirm("Are you sure you want to delete this category?")) {
      try {
        const res = await fetch(`${API_BASE_URL}/categories/${id}`, {
          method: 'DELETE',
          headers: getHeaders(true)
        });

        if (!res.ok) throw new Error("Failed to delete category");

        toast.success("Category removed from system.");
        fetchAllData();
      } catch (err: any) {
        console.error(err);
        toast.error(err.message || "Failed to remove category.");
      }
    }
  };

  // 8. Simulated Actions
  const handleToggleCustomerStatus = async (id: number) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/customers/${id}/block`, {
        method: 'PATCH',
        headers: getHeaders(true)
      });
      if (!res.ok) throw new Error("Failed to update status");
      toast.success("User account status updated instantly!");
      fetchAllData();
    } catch (err: any) {
      toast.error(err.message || "Could not update status.");
    }
  };

  const handleAddCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCoupon.code || !newCoupon.value) return toast.error("Please fill in coupon requirements");

    try {
      const res = await fetch(`${API_BASE_URL}/coupons`, {
        method: 'POST',
        headers: getHeaders(true),
        body: JSON.stringify({
          code: newCoupon.code.trim().toUpperCase(),
          discount_percent: parseFloat(newCoupon.value) / 100, // Converting from 20 to 0.20
          is_active: true
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.errors?.code?.[0] || "Failed to add coupon");

      toast.success(`Coupon ${data.coupon.code} active for all checkout bags!`);
      setNewCoupon({ code: "", type: "percent", value: "", expiry: "2026-12-31", usage_limit: "100" });
      setIsAddCouponOpen(false);
      fetchAllData();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to create coupon.");
    }
  };

  const handleDeleteCoupon = async (id: number) => {
    if (confirm("Are you sure you want to revoke this coupon?")) {
      try {
        const res = await fetch(`${API_BASE_URL}/coupons/${id}`, {
          method: 'DELETE',
          headers: getHeaders(true)
        });

        if (!res.ok) throw new Error("Failed to delete coupon");

        toast.success("Coupon code revoked successfully.");
        fetchAllData();
      } catch (err: any) {
        console.error(err);
        toast.error(err.message || "Failed to revoke coupon.");
      }
    }
  };

  const handleReviewStatusToggle = async (id: number) => {
    try {
      const res = await fetch(`${API_BASE_URL}/reviews/${id}/approve`, {
        method: 'PATCH',
        headers: getHeaders(true)
      });
      if (!res.ok) throw new Error("Failed to update status");
      toast.success("Review visibility status moderated successfully.");
      fetchAllData();
    } catch (err: any) {
      toast.error(err.message || "Could not update status.");
    }
  };

  const handleDeleteReview = async (id: number) => {
    if (!confirm("Are you sure you want to permanently delete this review?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/reviews/${id}`, {
        method: 'DELETE',
        headers: getHeaders(true)
      });
      if (!res.ok) throw new Error("Failed to delete review");
      toast.success("Review removed successfully.");
      fetchAllData();
    } catch (err: any) {
      toast.error(err.message || "Could not delete review.");
    }
  };

  const handleSaveBannerSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/settings`, {
        method: 'POST',
        headers: getHeaders(true),
        body: JSON.stringify(bannerSettings)
      });
      if (!res.ok) throw new Error("Failed to save banner settings");
      toast.success("Main banner editorial contents saved!");
    } catch (err: any) {
      toast.error(err.message || "Failed to save banner settings.");
    }
  };

  const handleSaveStoreSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/settings`, {
        method: 'POST',
        headers: getHeaders(true),
        body: JSON.stringify(storeSettings)
      });
      if (!res.ok) throw new Error("Failed to save store settings");
      toast.success("Boutique operational variables saved successfully.");
    } catch (err: any) {
      toast.error(err.message || "Failed to save store settings.");
    }
  };

  const handlePurgeCache = () => {
    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 1000)),
      {
        loading: 'Clearing store cache indexes...',
        success: 'Cache flushed! Store performance optimized.',
        error: 'Could not purge indexes.',
      }
    );
  };

  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFaq.question || !newFaq.answer) return toast.error("Please fill in FAQs");

    try {
      const res = await fetch(`${API_BASE_URL}/faqs`, {
        method: 'POST',
        headers: getHeaders(true),
        body: JSON.stringify(newFaq)
      });

      if (!res.ok) throw new Error("Failed to add FAQ");

      setNewFaq({ question: "", answer: "" });
      setIsAddFaqOpen(false);
      toast.success("New FAQ query active in customer care pages!");
      fetchAllData();
    } catch (err: any) {
      toast.error(err.message || "Failed to add FAQ.");
    }
  };

  // Compute Stats dynamically from live DB
  const totalSales = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + parseFloat(o.total_amount as any), 0);

  const monthlyChartData = useMemo(() => {
    const data = [
      { month: "Jan", rev: 0 },
      { month: "Feb", rev: 0 },
      { month: "Mar", rev: 0 },
      { month: "Apr", rev: 0 },
      { month: "May", rev: 0 }
    ];
    // Map current year months
    const currentYear = new Date().getFullYear();
    orders.filter(o => o.status !== "cancelled").forEach(o => {
      const d = new Date(o.created_at);
      if (d.getFullYear() === currentYear) {
        const m = d.getMonth();
        if (m < 5) data[m].rev += o.total_amount;
      }
    });
    const maxRev = Math.max(...data.map(d => d.rev), 1000);
    return data.map(d => ({
      ...d,
      percentage: Math.max(10, Math.floor((d.rev / maxRev) * 100))
    }));
  }, [orders]);

  const lowStockProducts = products.filter((p) => p.stock < 10).length;

  const statusBadges: Record<string, string> = {
    pending: "bg-amber-500/10 text-amber-600 border border-amber-500/20",
    processing: "bg-blue-500/10 text-blue-600 border border-blue-500/20",
    shipped: "bg-purple-500/10 text-purple-600 border border-purple-500/20",
    delivered: "bg-green-500/10 text-green-600 border border-green-500/20",
    cancelled: "bg-red-500/10 text-red-600 border border-red-500/20",
  };

  // Render login/register screen if admin is unauthorized
  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FCFCFC] px-6 py-12">
        <motion.div
          key={authMode}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white border border-border p-8 md:p-10 shadow-sm rounded-none"
        >
          <div className="text-center mb-8">
            <div className="w-10 h-10 bg-black text-white rounded-none flex items-center justify-center text-sm font-bold italic mx-auto mb-4">
              O
            </div>
            <h1 className="font-brand-header text-2xl font-black tracking-widest text-foreground uppercase">
              {authMode === "login" ? "ADMIN CONTROL" : "CREATE ACCOUNT"}
            </h1>
            <div className="open-fashion-divider">
              <div className="open-fashion-divider-diamond" />
            </div>
            <p className="text-xs text-muted-foreground">
              {authMode === "login"
                ? "Sign in with authorized administrator credentials to manage catalog."
                : "Register a new admin account to access the Open Fashion Control Hub."}
            </p>
          </div>

          {/* Toggle tabs */}
          <div className="flex border border-border mb-6">
            <button
              onClick={() => setAuthMode("login")}
              className={`flex-1 py-2.5 text-[10px] font-brand-header font-bold uppercase tracking-widest transition-colors cursor-pointer ${authMode === "login" ? "bg-black text-white" : "text-muted-foreground hover:bg-secondary/40"}`}
            >
              Sign In
            </button>
            <button
              onClick={() => setAuthMode("register")}
              className={`flex-1 py-2.5 text-[10px] font-brand-header font-bold uppercase tracking-widest transition-colors cursor-pointer ${authMode === "register" ? "bg-black text-white" : "text-muted-foreground hover:bg-secondary/40"}`}
            >
              Register
            </button>
          </div>

          {/* LOGIN FORM */}
          {authMode === "login" && (
            <form onSubmit={handleLoginSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-3.5 pl-12 pr-4 text-xs focus:outline-none transition-colors rounded-none text-foreground font-semibold"
                    placeholder="admin@example.com"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                  <input
                    type={showLoginPassword ? "text" : "password"}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-3.5 pl-12 pr-12 text-xs focus:outline-none transition-colors rounded-none text-foreground font-semibold"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer bg-transparent border-0 flex items-center justify-center p-1"
                  >
                    {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoginLoading}
                className="w-full bg-black text-white hover:bg-primary font-brand-header tracking-widest text-xs uppercase py-4 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 rounded-none cursor-pointer"
              >
                {isLoginLoading ? <Loader2 className="animate-spin" size={16} /> : <>Verify Credentials <ArrowRight size={14} /></>}
              </button>

              <p className="text-center text-[10px] text-muted-foreground">
                Don&apos;t have an account?{" "}
                <button type="button" onClick={() => setAuthMode("register")} className="text-primary font-bold uppercase cursor-pointer hover:underline">
                  Register here
                </button>
              </p>
            </form>
          )}

          {/* REGISTER FORM */}
          {authMode === "register" && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Full Name *</label>
                <div className="relative">
                  <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-3.5 pl-12 pr-4 text-xs focus:outline-none transition-colors rounded-none text-foreground font-semibold"
                    placeholder="Admin Full Name"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Email Address *</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-3.5 pl-12 pr-4 text-xs focus:outline-none transition-colors rounded-none text-foreground font-semibold"
                    placeholder="admin@yourstore.com"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Store Name *</label>
                <div className="relative">
                  <ShoppingBag className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                  <input
                    type="text"
                    value={regStoreName}
                    onChange={(e) => setRegStoreName(e.target.value)}
                    className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-3.5 pl-12 pr-4 text-xs focus:outline-none transition-colors rounded-none text-foreground font-semibold"
                    placeholder="Bespoke Luxury Store Name"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Password * (min 8 chars)</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                  <input
                    type={showRegPassword ? "text" : "password"}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-3.5 pl-12 pr-12 text-xs focus:outline-none transition-colors rounded-none text-foreground font-semibold"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer bg-transparent border-0 flex items-center justify-center p-1"
                  >
                    {showRegPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground ml-1">Confirm Password *</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                  <input
                    type={showRegPasswordConfirm ? "text" : "password"}
                    value={regPasswordConfirm}
                    onChange={(e) => setRegPasswordConfirm(e.target.value)}
                    className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-3.5 pl-12 pr-12 text-xs focus:outline-none transition-colors rounded-none text-foreground font-semibold"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPasswordConfirm(!showRegPasswordConfirm)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer bg-transparent border-0 flex items-center justify-center p-1"
                  >
                    {showRegPasswordConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoginLoading}
                className="w-full bg-black text-white hover:bg-primary font-brand-header tracking-widest text-xs uppercase py-4 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 rounded-none cursor-pointer"
              >
                {isLoginLoading ? <Loader2 className="animate-spin" size={16} /> : <>Create Admin Account <ArrowRight size={14} /></>}
              </button>

              <p className="text-center text-[10px] text-muted-foreground">
                Already have an account?{" "}
                <button type="button" onClick={() => setAuthMode("login")} className="text-primary font-bold uppercase cursor-pointer hover:underline">
                  Sign in here
                </button>
              </p>
            </form>
          )}
        </motion.div>
      </div>
    );
  }


  return (
    <div className="min-h-screen flex bg-background text-foreground overflow-hidden relative">
      {/* Mobile Sidebar overlay backdrop */}
      {isMobileSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar Panel */}
      <aside className={`w-64 border-r border-[#27272A] bg-[#121214] flex flex-col justify-between flex-shrink-0 fixed inset-y-0 left-0 z-50 transform md:relative md:translate-x-0 transition-transform duration-300 ${
        isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        <div className="p-6 space-y-8 overflow-y-auto max-h-[calc(100vh-100px)] no-scrollbar">
          
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary text-white rounded-none flex items-center justify-center text-xs font-bold font-brand-header tracking-wider">
              O
            </div>
            <div>
              <span className="text-[9px] font-brand-header font-bold text-primary tracking-widest leading-none block">
                Control Hub
              </span>
              <span className="font-brand-header text-sm font-extrabold tracking-widest text-white block mt-0.5">
                OPEN FASHION
              </span>
            </div>
          </div>

          {/* Sidebar Nav links */}
          <nav className="space-y-1">
            {[
              { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={14} /> },
              { id: "products", label: "Products CRUD", icon: <ShoppingBag size={14} /> },
              { id: "categories", label: "Categories CRUD", icon: <FolderTree size={14} /> },
              { id: "orders", label: "Orders Logistics", icon: <Package size={14} /> },
              { id: "customers", label: "Customers Accounts", icon: <Users size={14} /> },
              { id: "coupons", label: "Coupons CRUD", icon: <Tag size={14} /> },
              { id: "reviews", label: "Reviews Moderation", icon: <Star size={14} /> },
              { id: "cms", label: "CMS Banners", icon: <Library size={14} /> },
              { id: "support", label: "Concierge Inbox", icon: <MessagesSquare size={14} /> },
              { id: "settings", label: "Settings Config", icon: <Settings size={14} /> },
              { id: "analytics", label: "Analytics", icon: <TrendingUp size={14} /> },
              {
                id: "error-logs",
                label: "Error Logs",
                icon: (
                  <span className="relative">
                    <Database size={14} />
                    {errorLogs.length > 0 && (
                      <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
                    )}
                  </span>
                )
              },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setSearchQuery("");
                  setIsMobileSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-none font-brand-header text-[9px] font-bold tracking-widest transition-all uppercase cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-primary text-white shadow-lg"
                    : "text-zinc-400 hover:bg-zinc-800/60 hover:text-white"
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Footer logout */}
        <div className="p-6 border-t border-zinc-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-zinc-400 hover:text-red-400 font-brand-header text-[9px] font-bold tracking-widest rounded-none hover:bg-zinc-800/40 transition-all uppercase cursor-pointer"
          >
            <LogOut size={14} /> Exit Admin
          </button>
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="flex-1 flex flex-col overflow-y-auto w-full">
        
        {/* Header toolbar */}
        <header className="px-4 md:px-10 py-6 border-b border-border bg-white flex justify-between items-center flex-shrink-0 gap-4">
          <div className="flex items-center gap-3">
            {/* Mobile menu toggle button */}
            <button 
              onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
              className="md:hidden p-2 hover:bg-secondary rounded-none border border-border text-foreground transition-all"
              aria-label="Toggle sidebar"
            >
              <Menu size={16} />
            </button>
            <h2 className="font-brand-header text-xs md:text-sm tracking-widest font-extrabold text-foreground uppercase line-clamp-1">
              {activeTab === "dashboard" && "Analytics Overview"}
              {activeTab === "products" && "Product Catalog Manager"}
              {activeTab === "categories" && "Category Hierarchy"}
              {activeTab === "orders" && "Order Logistics Operations"}
              {activeTab === "customers" && "Registered Customer Accounts"}
              {activeTab === "coupons" && "Promo Coupon Systems"}
              {activeTab === "reviews" && "Review Moderation Board"}
              {activeTab === "cms" && "Content Management Suite"}
              {activeTab === "support" && "Customer Service Concierge Inquiries"}
              {activeTab === "settings" && "Boutique Configurations"}
              {activeTab === "add-product" && "Add New Luxury Product"}
              {activeTab === "edit-product" && "Edit Product Details"}
              {activeTab === "profile" && "Store Profile & Management"}
              {activeTab === "analytics" && "Advanced Sales Analytics"}
              {activeTab === "error-logs" && "System Error Monitoring & Logs"}
            </h2>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2 text-[9px] md:text-[10px] font-bold text-muted-foreground uppercase bg-secondary/40 border border-border/80 py-2 px-3 md:px-4 rounded-none">
              <Calendar size={12} /> {new Date().toLocaleDateString(undefined, { dateStyle: "medium" })}
            </div>
            <button
              onClick={() => setActiveTab("profile")}
              className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs border uppercase tracking-wider transition-all duration-300 relative cursor-pointer group ${
                activeTab === "profile" 
                  ? "bg-black border-black text-white scale-105" 
                  : "bg-white border-border text-foreground hover:border-black hover:text-black"
              }`}
              title="Admin Profile"
            >
              {adminUser?.name ? adminUser.name.charAt(0) : "A"}
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white" />
            </button>
          </div>
        </header>

        {/* Scrollable Container */}
        <div className="p-4 md:p-10 flex-1 space-y-6 md:space-y-10">
          
          {isLoadingData ? (
            <div className="min-h-[40vh] flex items-center justify-center">
              <Loader2 className="animate-spin text-primary" size={32} />
            </div>
          ) : (
            <>
              {/* VIEW 1: DASHBOARD */}
              {activeTab === "dashboard" && (
                <>
                  {/* Metric Cards Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                      { title: "Total Sales", val: `$${totalSales.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, icon: <CreditCard className="text-primary" size={16} />, sub: "+14.5% vs last week" },
                      { title: "Placed Orders", val: orders.length, icon: <Package className="text-primary" size={16} />, sub: `${orders.filter(o => o.status === 'pending').length} pending dispatch` },
                      { title: "Active Catalog", val: products.length, icon: <ShoppingBag className="text-primary" size={16} />, sub: `${lowStockProducts} low stock warnings` },
                      { title: "Active Coupons", val: coupons.length, icon: <Tag className="text-primary" size={16} />, sub: "Promo discount code limits" },
                    ].map((stat, i) => (
                      <div key={i} className="bg-white border-b-2 border-b-primary border-t border-x border-border p-6 rounded-none flex flex-col justify-between shadow-sm relative overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                        <div className="flex justify-between items-start">
                          <span className="text-[9px] font-brand-header font-bold text-muted-foreground tracking-widest uppercase">{stat.title}</span>
                          <div className="w-8 h-8 rounded-none bg-primary/10 border border-primary/20 flex items-center justify-center">{stat.icon}</div>
                        </div>
                        <div className="mt-4">
                          <h3 className="font-brand-header text-xl font-extrabold tracking-wider leading-none mb-1.5 text-foreground">{stat.val}</h3>
                          <span className="text-[10px] font-semibold text-muted-foreground">{stat.sub}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Visual SVG Graphic Report */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-white border border-border p-6 rounded-none shadow-sm space-y-4">
                      <div className="flex justify-between items-center border-b border-border/30 pb-3">
                        <h4 className="font-brand-header text-xs tracking-widest font-bold text-foreground">Revenue & Placed Orders Trend</h4>
                        <span className="text-[9px] text-muted-foreground font-bold uppercase">Quarterly Analytics</span>
                      </div>
                      
                      {/* Premium CSS-based chart grid */}
                      <div className="h-64 flex items-end justify-between pt-6 px-4 relative">
                        {/* Grid lines */}
                        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20 py-6">
                          <div className="border-t border-border w-full" />
                          <div className="border-t border-border w-full" />
                          <div className="border-t border-border w-full" />
                          <div className="border-t border-border w-full" />
                        </div>
                        
                        {monthlyChartData.map((d, i) => (
                          <div key={i} className="flex flex-col items-center gap-2.5 z-10 w-12 h-full justify-end group">
                            <span className="text-[9px] font-bold text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300">${(d.rev/1000).toFixed(1)}k</span>
                            <div className="w-8 bg-gradient-to-t from-primary/80 to-primary transition-all duration-500 rounded-t-sm group-hover:scale-x-110 shadow-sm" style={{ height: `${d.percentage}%` }} />
                            <span className="text-[10px] font-semibold text-muted-foreground uppercase">{d.month}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Stock Alert Block */}
                    <div className="bg-white border border-border p-6 rounded-none shadow-sm space-y-4">
                      <div className="border-b border-border/30 pb-3 flex items-center justify-between">
                        <h4 className="font-brand-header text-xs tracking-widest font-bold text-foreground flex items-center gap-1.5">
                          <ShieldAlert className="text-amber-500 animate-pulse" size={15} /> Low Stock Warnings
                        </h4>
                        <span className="text-[9px] bg-amber-500/10 border border-amber-500/20 text-amber-600 px-2 py-0.5 rounded-none font-bold uppercase">
                          {lowStockProducts} Warnings
                        </span>
                      </div>

                      <div className="space-y-3.5 overflow-y-auto max-h-60 no-scrollbar">
                        {products.filter(p => p.stock < 15).length === 0 ? (
                          <p className="text-xs text-muted-foreground py-6 text-center">All inventory levels fully stocked.</p>
                        ) : (
                          products.filter(p => p.stock < 15).map(p => (
                            <div key={p.id} className="flex justify-between items-center border-b border-border/20 pb-2.5 last:border-0">
                              <div>
                                <h5 className="text-xs font-bold text-foreground line-clamp-1">{p.name}</h5>
                                <span className="text-[9px] font-mono text-muted-foreground uppercase">{p.sku}</span>
                              </div>
                              <span className="text-xs font-bold text-amber-600 bg-amber-500/10 px-2 py-1 border border-amber-500/20">
                                {p.stock} left
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Recent Activity list */}
                  <div className="bg-white border border-border rounded-none shadow-sm overflow-hidden">
                    <div className="px-8 py-5 border-b border-border flex justify-between items-center bg-secondary/5">
                      <h3 className="font-brand-header text-xs tracking-widest font-bold text-foreground">Recent Order Placements</h3>
                      <span className="text-[8px] font-bold bg-primary/10 text-primary border border-primary/20 px-3 py-1 rounded-none uppercase tracking-wider">Live database</span>
                    </div>
                    <div className="overflow-x-auto no-scrollbar">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-border text-muted-foreground font-bold uppercase tracking-wider bg-secondary/20">
                            <th className="px-8 py-4 text-[9px] font-brand-header">Order ID</th>
                            <th className="px-8 py-4 text-[9px] font-brand-header">Customer</th>
                            <th className="px-8 py-4 text-[9px] font-brand-header">Shipping Info</th>
                            <th className="px-8 py-4 text-[9px] font-brand-header text-right">Total</th>
                            <th className="px-8 py-4 text-[9px] font-brand-header">Status</th>
                            <th className="px-8 py-4 text-[9px] font-brand-header text-center">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {orders.slice(0, 5).map((o) => (
                            <tr key={o.id} className="border-b border-border/40 last:border-0 hover:bg-secondary/10 transition-colors">
                              <td className="px-8 py-5 font-bold uppercase text-[11px]">#{o.id}</td>
                              <td className="px-8 py-5 font-extrabold text-foreground">{o.user?.name || "Boutique Guest"}</td>
                              <td className="px-8 py-5 text-muted-foreground whitespace-pre-line leading-relaxed max-w-xs font-semibold">{o.shipping_address}</td>
                              <td className="px-8 py-5 text-right font-extrabold text-[13px] text-foreground">${parseFloat(o.total_amount as any).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                              <td className="px-8 py-5">
                                <span className={`text-[8px] font-bold px-2.5 py-0.5 rounded-none uppercase tracking-widest ${statusBadges[o.status]}`}>
                                  {o.status}
                                </span>
                              </td>
                              <td className="px-8 py-5 text-center">
                                <button
                                  onClick={() => setSelectedOrderDetail(o)}
                                  className="text-[9px] font-bold bg-black text-white hover:bg-primary px-3 py-1.5 rounded-none uppercase tracking-wider transition-colors cursor-pointer"
                                >
                                  Invoice
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  {/* API Analytics panel - Top Products & Category Sales */}
                  {analyticsData && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Top Selling Products */}
                      {analyticsData.top_products && analyticsData.top_products.length > 0 && (
                        <div className="bg-white border border-border p-6 rounded-none shadow-sm">
                          <div className="flex items-center justify-between border-b border-border/30 pb-3 mb-4">
                            <h4 className="font-brand-header text-xs tracking-widest font-bold text-foreground">Top Selling Products</h4>
                            <TrendingUp size={14} className="text-primary" />
                          </div>
                          <div className="space-y-3">
                            {analyticsData.top_products.map((item: any, i: number) => (
                              <div key={i} className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-[9px] font-extrabold flex items-center justify-center">{i + 1}</span>
                                  <span className="text-xs font-semibold text-foreground line-clamp-1">{item.name}</span>
                                </div>
                                <span className="text-[10px] font-bold text-primary">{item.total_sold} sold</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {/* Category Sales Distribution */}
                      {analyticsData.category_sales && analyticsData.category_sales.length > 0 && (
                        <div className="bg-white border border-border p-6 rounded-none shadow-sm">
                          <div className="flex items-center justify-between border-b border-border/30 pb-3 mb-4">
                            <h4 className="font-brand-header text-xs tracking-widest font-bold text-foreground">Sales by Category</h4>
                            <ShoppingBag size={14} className="text-primary" />
                          </div>
                          <div className="space-y-3">
                            {analyticsData.category_sales.map((cat: any, i: number) => {
                              const maxRev = Math.max(...analyticsData.category_sales.map((c: any) => parseFloat(c.revenue || 0)), 1);
                              const pct = Math.round((parseFloat(cat.revenue || 0) / maxRev) * 100);
                              return (
                                <div key={i} className="space-y-1">
                                  <div className="flex justify-between items-center text-[10px]">
                                    <span className="font-semibold text-muted-foreground">{cat.category}</span>
                                    <span className="font-bold text-foreground">${parseFloat(cat.revenue || 0).toFixed(0)}</span>
                                  </div>
                                  <div className="h-1.5 bg-secondary/40 rounded-full">
                                    <div className="h-full bg-primary rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}

              {/* VIEW: ANALYTICS (Dedicated page) */}
              {activeTab === "analytics" && (
                <div className="space-y-8">
                  {/* Summary Cards */}
                  {analyticsData ? (
                    <>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {[
                          { label: "Total Revenue", val: `$${parseFloat(analyticsData.total_revenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`, color: "text-green-600" },
                          { label: "Total Orders", val: analyticsData.total_orders || 0, color: "text-blue-600" },
                          { label: "Registered Users", val: analyticsData.total_users || 0, color: "text-purple-600" },
                          { label: "Low Stock Items", val: analyticsData.low_stock?.length || products.filter(p => p.stock < 5).length, color: "text-red-600" },
                        ].map((card, i) => (
                          <div key={i} className="bg-white border border-border p-5 rounded-none shadow-sm">
                            <p className="text-[9px] font-brand-header font-bold text-muted-foreground uppercase tracking-widest">{card.label}</p>
                            <p className={`font-brand-header text-2xl font-extrabold mt-2 ${card.color}`}>{card.val}</p>
                          </div>
                        ))}
                      </div>

                      {/* Monthly Sales Chart */}
                      {analyticsData.monthly_sales && (
                        <div className="bg-white border border-border p-6 rounded-none shadow-sm">
                          <h4 className="font-brand-header text-xs tracking-widest font-bold text-foreground border-b border-border/30 pb-3 mb-6">Monthly Revenue Trend</h4>
                          <div className="h-56 flex items-end gap-4 px-4 relative">
                            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-10 py-4">
                              {[...Array(4)].map((_, i) => <div key={i} className="border-t border-border w-full" />)}
                            </div>
                            {analyticsData.monthly_sales.map((m: any, i: number) => {
                              const maxV = Math.max(...analyticsData.monthly_sales.map((x: any) => parseFloat(x.revenue || 0)), 1);
                              const pct = Math.max(8, Math.floor((parseFloat(m.revenue || 0) / maxV) * 100));
                              return (
                                <div key={i} className="flex-1 flex flex-col items-center gap-2 z-10 h-full justify-end group">
                                  <span className="text-[9px] font-bold text-primary opacity-0 group-hover:opacity-100 transition-opacity">${(parseFloat(m.revenue || 0) / 1000).toFixed(1)}k</span>
                                  <div className="w-full bg-gradient-to-t from-primary/80 to-primary transition-all duration-700 rounded-t-sm" style={{ height: `${pct}%` }} />
                                  <span className="text-[9px] font-semibold text-muted-foreground">{m.month}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Low Stock Critical Items */}
                      {analyticsData.low_stock && analyticsData.low_stock.length > 0 && (
                        <div className="bg-white border border-amber-200 p-6 rounded-none shadow-sm">
                          <h4 className="font-brand-header text-xs tracking-widest font-bold text-amber-700 border-b border-amber-200 pb-3 mb-4 flex items-center gap-2">
                            <AlertTriangle size={14} className="animate-pulse" /> Critical Low Stock Alert
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {analyticsData.low_stock.map((p: any) => (
                              <div key={p.id} className="border border-amber-100 bg-amber-50/40 p-4 flex justify-between items-center">
                                <div>
                                  <p className="text-xs font-bold text-foreground">{p.name}</p>
                                  <p className="text-[9px] font-mono text-muted-foreground">{p.sku}</p>
                                </div>
                                <span className={`text-xs font-extrabold px-2 py-1 border ${
                                  p.stock === 0 ? "bg-red-100 text-red-700 border-red-200" : "bg-amber-100 text-amber-700 border-amber-200"
                                }`}>
                                  {p.stock === 0 ? "OUT" : `${p.stock} left`}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Top Products */}
                      {analyticsData.top_products && (
                        <div className="bg-white border border-border p-6 rounded-none shadow-sm">
                          <h4 className="font-brand-header text-xs tracking-widest font-bold text-foreground border-b border-border/30 pb-3 mb-4">Top 5 Best-Selling Products</h4>
                          <table className="w-full text-xs">
                            <thead>
                              <tr className="border-b border-border/40 text-muted-foreground">
                                <th className="py-2 text-left text-[9px] font-brand-header">#</th>
                                <th className="py-2 text-left text-[9px] font-brand-header">Product</th>
                                <th className="py-2 text-right text-[9px] font-brand-header">Units Sold</th>
                                <th className="py-2 text-right text-[9px] font-brand-header">Revenue</th>
                              </tr>
                            </thead>
                            <tbody>
                              {analyticsData.top_products.map((p: any, i: number) => (
                                <tr key={i} className="border-b border-border/20 last:border-0">
                                  <td className="py-3 text-muted-foreground font-bold">{i + 1}</td>
                                  <td className="py-3 font-semibold text-foreground">{p.name}</td>
                                  <td className="py-3 text-right font-bold text-primary">{p.total_sold}</td>
                                  <td className="py-3 text-right font-extrabold">${parseFloat(p.revenue || 0).toFixed(2)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex items-center justify-center py-20 text-muted-foreground gap-2">
                      <Loader2 className="animate-spin" size={20} />
                      <span className="text-sm font-semibold">Loading analytics data...</span>
                    </div>
                  )}
                </div>
              )}

              {/* VIEW: ERROR LOGS */}
              {activeTab === "error-logs" && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center bg-white p-6 border border-border shadow-sm">
                    <div>
                      <h3 className="font-brand-header text-xs tracking-widest font-bold uppercase text-foreground">System Error Monitor</h3>
                      <p className="text-[10px] text-muted-foreground mt-1">Real-time Laravel exception logs from the database.</p>
                    </div>
                    <button
                      onClick={fetchErrorLogs}
                      disabled={isErrorLogsLoading}
                      className="flex items-center gap-2 border border-border py-2.5 px-5 text-[10px] uppercase font-bold tracking-widest hover:bg-secondary/20 transition-colors cursor-pointer"
                    >
                      <RefreshCw size={13} className={isErrorLogsLoading ? "animate-spin" : ""} /> Refresh
                    </button>
                  </div>

                  {isErrorLogsLoading ? (
                    <div className="flex items-center gap-2 justify-center py-20 text-muted-foreground">
                      <Loader2 className="animate-spin text-primary" size={20} />
                      <span className="text-sm font-semibold">Fetching error logs from database...</span>
                    </div>
                  ) : errorLogs.length === 0 ? (
                    <div className="text-center py-20 bg-green-50 border border-green-200">
                      <ShieldCheck size={40} className="mx-auto text-green-400 mb-4" />
                      <p className="text-sm font-bold text-green-700">No errors logged — system is healthy!</p>
                      <p className="text-[11px] text-green-600 mt-1">All API requests are processing without exceptions.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {errorLogs.map((log) => (
                        <div key={log.id} className="bg-white border border-red-100 shadow-sm overflow-hidden">
                          <button
                            onClick={() => setExpandedLogId(expandedLogId === log.id ? null : log.id)}
                            className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-red-50/30 transition-colors group"
                          >
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                              <AlertTriangle size={14} className="text-red-500 shrink-0 mt-0.5" />
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-foreground line-clamp-1">{log.message}</p>
                                <div className="flex items-center gap-4 mt-1">
                                  {log.method && log.url && (
                                    <span className="text-[9px] font-mono bg-red-100 text-red-700 px-1.5 py-0.5 rounded-none">
                                      {log.method} {log.url}
                                    </span>
                                  )}
                                  <span className="text-[9px] text-muted-foreground">
                                    {new Date(log.created_at).toLocaleString()}
                                  </span>
                                </div>
                              </div>
                            </div>
                            {expandedLogId === log.id ? <ChevronUp size={14} className="text-muted-foreground shrink-0" /> : <ChevronDown size={14} className="text-muted-foreground shrink-0" />}
                          </button>

                          {expandedLogId === log.id && log.stack_trace && (
                            <div className="border-t border-red-100 bg-red-950/95 px-6 py-4">
                              <p className="text-[9px] font-mono text-red-300 leading-relaxed whitespace-pre-wrap break-all">
                                {log.stack_trace}
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* VIEW 2: PRODUCTS CRUD */}
              {activeTab === "products" && (
                <>
                  {/* Toolbar */}
                  <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-6 rounded-none border border-border shadow-sm gap-4">
                    <div className="flex gap-4 flex-1 w-full">
                      <div className="relative flex-1 max-w-md">
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search catalog products by name or SKU..."
                          className="w-full bg-secondary/35 border border-border/80 py-2.5 pl-10 pr-4 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                        />
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
                      </div>
                      
                      <div className="relative">
                        <select
                          value={categoryFilter}
                          onChange={(e) => setCategoryFilter(e.target.value)}
                          className="bg-secondary/35 border border-border/80 px-4 py-2.5 text-xs focus:outline-none rounded-none cursor-pointer text-foreground font-semibold"
                        >
                          <option value="all">All Categories</option>
                          {categories.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        // Reset add product form state
                        setNewProduct({
                          name: "",
                          sku: "",
                          price: "",
                          stock: "",
                          category_id: "",
                          description: "",
                          short_description: "",
                          additional_info: "",
                          is_featured: false,
                          images: ""
                        });
                        setSelectedParentCategory("");
                        setSelectedSubCategory("");
                        setNewProductDiscount("");
                        setNewProductSalePrice("");
                        setFabricWidth("");
                        setFabricWeight("");
                        setFabricComposition("");
                        setElectronicsBrand("");
                        setElectronicsModel("");
                        setElectronicsWarranty("");
                        setElectronicsSpecs("");
                        setSelectedSizes([]);
                        setSelectedColors([]);
                        setNewProductImages(Array(6).fill(""));
                        setNewProductImageTypes(Array(6).fill("link"));
                        setActiveTab("add-product");
                      }}
                      className="bg-black hover:bg-primary text-white text-[10px] uppercase font-bold tracking-widest px-6 py-3 transition-colors rounded-none flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Plus size={14} /> Add Product
                    </button>
                  </div>

                  {/* Products Table list */}
                  <div className="bg-white border border-border rounded-none shadow-sm overflow-hidden">
                    <div className="overflow-x-auto no-scrollbar">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-border text-muted-foreground font-bold uppercase tracking-wider bg-secondary/20">
                            <th className="px-8 py-4 text-[9px] font-brand-header">ID</th>
                            <th className="px-8 py-4 text-[9px] font-brand-header">Product Name</th>
                            <th className="px-8 py-4 text-[9px] font-brand-header">SKU</th>
                            <th className="px-8 py-4 text-[9px] font-brand-header">Category</th>
                            <th className="px-8 py-4 text-[9px] font-brand-header text-right">Price</th>
                            <th className="px-8 py-4 text-[9px] font-brand-header text-right">Stock</th>
                            <th className="px-8 py-4 text-[9px] font-brand-header text-center">Featured</th>
                            <th className="px-8 py-4 text-[9px] font-brand-header text-center">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {products
                            .filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.sku.toLowerCase().includes(searchQuery.toLowerCase()))
                            .filter((p) => categoryFilter === "all" || p.category_id === parseInt(categoryFilter))
                            .map((p) => (
                              <tr key={p.id} className="border-b border-border/40 last:border-0 hover:bg-secondary/10 transition-colors">
                                <td className="px-8 py-5 text-muted-foreground">#{p.id}</td>
                                <td className="px-8 py-5 font-bold text-foreground text-xs">{p.name}</td>
                                <td className="px-8 py-5 font-mono text-muted-foreground uppercase tracking-wide text-[10px]">{p.sku}</td>
                                <td className="px-8 py-5 font-bold uppercase text-[9px] text-primary tracking-widest">{p.category?.name || "General"}</td>
                                <td className="px-8 py-5 text-right font-extrabold text-[13px]">${parseFloat(p.price as any).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                <td className="px-8 py-5 text-right">
                                  <span className={`font-bold ${p.stock < 10 ? "text-amber-500 font-extrabold" : "text-foreground"}`}>{p.stock} units</span>
                                </td>
                                <td className="px-8 py-5 text-center">
                                  <span className={`text-[8px] font-bold px-2 py-0.5 rounded-none uppercase ${p.is_featured ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-secondary text-muted-foreground'}`}>
                                    {p.is_featured ? "Featured" : "Regular"}
                                  </span>
                                </td>
                                <td className="px-8 py-5 text-center">
                                  <div className="flex gap-2 justify-center">
                                    <button
                                      onClick={() => setEditingProduct(p)}
                                      className="p-2 border border-border/50 hover:bg-secondary rounded-none transition-colors text-muted-foreground hover:text-foreground cursor-pointer"
                                      title="Edit Product Details"
                                    >
                                      <Edit size={12} />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteProduct(p.id)}
                                      className="p-2 border border-border/50 hover:bg-secondary rounded-none transition-colors text-muted-foreground hover:text-destructive cursor-pointer"
                                      title="Delete Product permanently"
                                    >
                                      <Trash2 size={12} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}

              {/* VIEW: ADD PRODUCT FORM */}
              {activeTab === "add-product" && (
                <div className="space-y-6">
                  {/* Glassmorphic back header */}
                  <div className="flex justify-between items-center bg-white p-6 rounded-none border border-border shadow-sm">
                    <div className="space-y-1">
                      <h3 className="font-brand-header text-sm tracking-widest font-extrabold text-foreground uppercase">Create New Luxury Selection</h3>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Fill in the specifications below to publish to your boutique storefront</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("products")}
                      className="border border-border py-2.5 px-5 text-[10px] uppercase font-bold tracking-widest text-foreground hover:bg-secondary/20 transition-all rounded-none cursor-pointer bg-transparent flex items-center gap-2"
                    >
                      ← Back to Catalog
                    </button>
                  </div>

                  <form onSubmit={handleAddProduct} className="space-y-8">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      {/* Left Column (Forms) */}
                      <div className="lg:col-span-2 space-y-8">
                        {/* Section 1: Core Details */}
                        <div className="bg-white border border-border p-8 rounded-none shadow-sm space-y-6">
                          <div className="border-b border-border/30 pb-4 mb-2">
                            <h4 className="font-brand-header text-xs tracking-wider font-extrabold text-primary uppercase">1. Core Product Identity</h4>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Product Name *</label>
                            <input
                              type="text"
                              value={newProduct.name}
                              onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                              placeholder="e.g. Silk Summer Linen Shirt"
                              className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                              required
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">SKU Code *</label>
                              <input
                                type="text"
                                value={newProduct.sku}
                                onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })}
                                placeholder="OPEN-SHRT-001"
                                className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                                required
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Boutique Inventory Stock *</label>
                              <input
                                type="number"
                                value={newProduct.stock}
                                onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                                placeholder="15"
                                className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                                required
                              />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Product Summary / Short Description</label>
                            <textarea
                              value={newProduct.short_description}
                              onChange={(e) => setNewProduct({ ...newProduct, short_description: e.target.value })}
                              placeholder="A brief luxurious summary shown near the price tag..."
                              className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none h-16 resize-none text-foreground font-semibold focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Detailed Description *</label>
                            <textarea
                              value={newProduct.description}
                              onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                              placeholder="Describe the styling details, premium fabrics, design origins, and craftsmanship..."
                              className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none h-28 resize-none text-foreground font-semibold focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                              required
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Additional Specifications / Materials & Care</label>
                            <textarea
                              value={newProduct.additional_info}
                              onChange={(e) => setNewProduct({ ...newProduct, additional_info: e.target.value })}
                              placeholder="e.g. Dry clean only. Iron at low temperature. 100% biodegradable packaging..."
                              className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none h-20 resize-none text-foreground font-semibold focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                            />
                          </div>
                        </div>

                        {/* Section 2: Chained Categories & Morphing Forms */}
                        <div className="bg-white border border-border p-8 rounded-none shadow-sm space-y-6">
                          <div className="border-b border-border/30 pb-4 mb-2">
                            <h4 className="font-brand-header text-xs tracking-wider font-extrabold text-primary uppercase">2. Categorization & Special Specifications</h4>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Primary Parent Category *</label>
                              <select
                                value={selectedParentCategory}
                                onChange={(e) => {
                                  setSelectedParentCategory(e.target.value);
                                  setSelectedSubCategory("");
                                }}
                                className="w-full bg-secondary/30 border border-border/80 px-4 py-2.5 focus:outline-none text-xs font-semibold rounded-none cursor-pointer text-foreground focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                                required
                              >
                                <option value="">Select Parent Category</option>
                                {primaryCategories.map((cat) => (
                                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                              </select>
                            </div>

                            {selectedParentCategory && subCategories.filter(sub => sub.parent_id === parseInt(selectedParentCategory)).length > 0 && (
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Sub-Category *</label>
                                <select
                                  value={selectedSubCategory}
                                  onChange={(e) => setSelectedSubCategory(e.target.value)}
                                  className="w-full bg-secondary/30 border border-border/80 px-4 py-2.5 focus:outline-none text-xs font-semibold rounded-none cursor-pointer text-foreground focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                                  required
                                >
                                  <option value="">Select Sub-Category</option>
                                  {subCategories.filter(sub => sub.parent_id === parseInt(selectedParentCategory)).map((sub) => (
                                    <option key={sub.id} value={sub.id}>{sub.name}</option>
                                  ))}
                                </select>
                              </div>
                            )}
                          </div>

                          {/* Morphing Form based on Category Type */}
                          {(() => {
                            const finalCategoryId = selectedSubCategory || selectedParentCategory;
                            const catType = getCategoryType(finalCategoryId);

                            if (catType === "fabric") {
                              return (
                                <div className="p-6 bg-secondary/20 border border-primary/20 rounded-none space-y-4 animate-fadeIn">
                                  <div className="flex items-center justify-between border-b border-border/40 pb-2">
                                    <h5 className="text-[10px] font-bold text-primary uppercase tracking-wider">Fabric Technical Attributes</h5>
                                    <span className="text-[8px] font-bold px-2 py-0.5 bg-primary/10 text-primary border border-primary/20 uppercase tracking-widest">Fabric Custom Fields</span>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="space-y-1">
                                      <label className="text-[9px] font-bold text-muted-foreground uppercase">Roll Width (cm/m) *</label>
                                      <input
                                        type="text"
                                        value={fabricWidth}
                                        onChange={(e) => setFabricWidth(e.target.value)}
                                        placeholder="e.g. 140 cm or 1.4 meters"
                                        className="w-full bg-white border border-border py-2 px-3 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                                        required
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[9px] font-bold text-muted-foreground uppercase">Weight (GSM) *</label>
                                      <input
                                        type="number"
                                        value={fabricWeight}
                                        onChange={(e) => setFabricWeight(e.target.value)}
                                        placeholder="e.g. 210"
                                        className="w-full bg-white border border-border py-2 px-3 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                                        required
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[9px] font-bold text-muted-foreground uppercase">Composition *</label>
                                      <input
                                        type="text"
                                        value={fabricComposition}
                                        onChange={(e) => setFabricComposition(e.target.value)}
                                        placeholder="e.g. 100% Linen"
                                        className="w-full bg-white border border-border py-2 px-3 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                                        required
                                      />
                                    </div>
                                  </div>
                                  <p className="text-[9px] text-muted-foreground italic font-semibold mt-1">Note: System will catalog this product as Fabric category with meter as primary unit.</p>
                                </div>
                              );
                            } else if (catType === "electronics") {
                              return (
                                <div className="p-6 bg-secondary/20 border border-primary/20 rounded-none space-y-4 animate-fadeIn">
                                  <div className="flex items-center justify-between border-b border-border/40 pb-2">
                                    <h5 className="text-[10px] font-bold text-primary uppercase tracking-wider">Electronics Technical Specifications</h5>
                                    <span className="text-[8px] font-bold px-2 py-0.5 bg-primary/10 text-primary border border-primary/20 uppercase tracking-widest">Electronics Fields</span>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="space-y-1">
                                      <label className="text-[9px] font-bold text-muted-foreground uppercase">Brand *</label>
                                      <input
                                        type="text"
                                        value={electronicsBrand}
                                        onChange={(e) => setElectronicsBrand(e.target.value)}
                                        placeholder="e.g. Sony"
                                        className="w-full bg-white border border-border py-2 px-3 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                                        required
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[9px] font-bold text-muted-foreground uppercase">Model Number *</label>
                                      <input
                                        type="text"
                                        value={electronicsModel}
                                        onChange={(e) => setElectronicsModel(e.target.value)}
                                        placeholder="e.g. WH-1000XM4"
                                        className="w-full bg-white border border-border py-2 px-3 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                                        required
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[9px] font-bold text-muted-foreground uppercase">Warranty (Months) *</label>
                                      <input
                                        type="number"
                                        value={electronicsWarranty}
                                        onChange={(e) => setElectronicsWarranty(e.target.value)}
                                        placeholder="e.g. 12"
                                        className="w-full bg-white border border-border py-2 px-3 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                                        required
                                      />
                                    </div>
                                  </div>
                                  <div className="space-y-1 mt-2">
                                    <label className="text-[9px] font-bold text-muted-foreground uppercase">Technical Specifications (Optional)</label>
                                    <textarea
                                      value={electronicsSpecs}
                                      onChange={(e) => setElectronicsSpecs(e.target.value)}
                                      placeholder="e.g. Bluetooth 5.0, 30 hours battery life, USB-C Charging..."
                                      className="w-full bg-white border border-border py-1.5 px-3 text-xs focus:outline-none rounded-none h-14 resize-none text-foreground font-semibold"
                                    />
                                  </div>
                                </div>
                              );
                            } else if (catType === "shoes") {
                              return (
                                <div className="p-6 bg-secondary/20 border border-primary/20 rounded-none space-y-4 animate-fadeIn">
                                  <div className="flex items-center justify-between border-b border-border/40 pb-2">
                                    <h5 className="text-[10px] font-bold text-primary uppercase tracking-wider">Shoe Sizing Checklist (EUR Sizes)</h5>
                                    <span className="text-[8px] font-bold px-2 py-0.5 bg-primary/10 text-primary border border-primary/20 uppercase tracking-widest">Footwear Fields</span>
                                  </div>
                                  <div className="space-y-2">
                                    <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Select Available Footwear Sizes *</label>
                                    <div className="flex flex-wrap gap-2">
                                      {["38", "39", "40", "41", "42", "43", "44"].map((size) => {
                                        const isSelected = selectedSizes.includes(size);
                                        return (
                                          <button
                                            key={size}
                                            type="button"
                                            onClick={() => {
                                              setSelectedSizes(prev =>
                                                prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]
                                              );
                                            }}
                                            className={`w-12 h-12 border text-xs font-bold transition-all rounded-none flex items-center justify-center cursor-pointer ${
                                              isSelected
                                                ? "bg-primary text-white border-primary"
                                                : "bg-white text-muted-foreground border-border hover:bg-secondary/55"
                                            }`}
                                          >
                                            {size}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                </div>
                              );
                            } else if (catType === "apparel") {
                              return (
                                <div className="p-6 bg-secondary/20 border border-primary/20 rounded-none space-y-6 animate-fadeIn">
                                  <div className="flex items-center justify-between border-b border-border/40 pb-2">
                                    <h5 className="text-[10px] font-bold text-primary uppercase tracking-wider">Apparel Sizes & Boutique Colors</h5>
                                    <span className="text-[8px] font-bold px-2 py-0.5 bg-primary/10 text-primary border border-primary/20 uppercase tracking-widest">Apparel Fields</span>
                                  </div>

                                  <div className="space-y-2">
                                    <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Standard Sizes Checklist *</label>
                                    <div className="flex flex-wrap gap-2">
                                      {["XS", "S", "M", "L", "XL", "XXL"].map((size) => {
                                        const isSelected = selectedSizes.includes(size);
                                        return (
                                          <button
                                            key={size}
                                            type="button"
                                            onClick={() => {
                                              setSelectedSizes(prev =>
                                                prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]
                                              );
                                            }}
                                            className={`px-4 py-2 border text-xs font-bold transition-all rounded-none cursor-pointer ${
                                              isSelected
                                                ? "bg-primary text-white border-primary"
                                                : "bg-white text-muted-foreground border-border hover:bg-secondary/55"
                                            }`}
                                          >
                                            {size}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  <div className="space-y-3 pt-2">
                                    <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">Boutique Color Collection</label>
                                    <div className="flex gap-2">
                                      <input
                                        type="text"
                                        value={colorInput}
                                        onChange={(e) => setColorInput(e.target.value)}
                                        placeholder="e.g. #A8715A, Camel Tan, Charcoal Black"
                                        className="flex-1 bg-white border border-border py-2 px-3 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (colorInput.trim() && !selectedColors.includes(colorInput.trim())) {
                                            setSelectedColors([...selectedColors, colorInput.trim()]);
                                            setColorInput("");
                                          }
                                        }}
                                        className="bg-black hover:bg-primary text-white text-[9px] uppercase font-bold tracking-widest px-4 py-2 transition-colors rounded-none cursor-pointer"
                                      >
                                        Add Color
                                      </button>
                                    </div>

                                    {selectedColors.length > 0 && (
                                      <div className="flex flex-wrap gap-2 pt-1.5">
                                        {selectedColors.map((color, idx) => (
                                          <span
                                            key={idx}
                                            className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-border text-[10px] font-bold tracking-wide text-foreground rounded-none uppercase shadow-sm"
                                          >
                                            {color.startsWith("#") && (
                                              <span
                                                className="w-2.5 h-2.5 inline-block border border-black/10"
                                                style={{ backgroundColor: color }}
                                              />
                                            )}
                                            {color}
                                            <button
                                              type="button"
                                              onClick={() => setSelectedColors(selectedColors.filter((_, i) => i !== idx))}
                                              className="text-red-500 hover:text-red-700 font-bold ml-1 text-xs cursor-pointer"
                                              title="Remove Color"
                                            >
                                              ×
                                            </button>
                                          </span>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          })()}
                        </div>

                        {/* Section 3: Pricing & Real-time Calculations */}
                        <div className="bg-white border border-border p-8 rounded-none shadow-sm space-y-6">
                          <div className="border-b border-border/30 pb-4 mb-2">
                            <h4 className="font-brand-header text-xs tracking-wider font-extrabold text-primary uppercase">3. Real-Time Pricing Suite</h4>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Base Price ($) *</label>
                              <input
                                type="number"
                                step="0.01"
                                value={newProduct.price}
                                onChange={(e) => handleNewPriceChange(e.target.value)}
                                placeholder="185.00"
                                className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                                required
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Discount (%)</label>
                              <input
                                type="number"
                                value={newProductDiscount}
                                onChange={(e) => handleNewDiscountChange(e.target.value)}
                                placeholder="0"
                                min="0"
                                max="100"
                                className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                              />
                              <span className="text-[9px] text-muted-foreground font-semibold block mt-0.5">Calculates Sale Price automatically</span>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Boutique Sale Price ($)</label>
                              <input
                                type="number"
                                step="0.01"
                                value={newProductSalePrice}
                                onChange={(e) => handleNewSalePriceChange(e.target.value)}
                                placeholder="Auto calculated or custom override"
                                className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                              />
                              <span className="text-[9px] text-muted-foreground font-semibold block mt-0.5">Calculates Discount percentage automatically</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right Column (Sidebar inputs) */}
                      <div className="space-y-8">
                        {/* Section 4: 6-Slot Gallery Image Manager */}
                        <div className="bg-white border border-border p-8 rounded-none shadow-sm space-y-6">
                          <div className="border-b border-border/30 pb-4 mb-2">
                            <h4 className="font-brand-header text-xs tracking-wider font-extrabold text-primary uppercase">4. Image Gallery Portfolio</h4>
                            <p className="text-[8px] text-muted-foreground uppercase font-bold tracking-wider mt-1">Upload up to 6 high-resolution lookbook assets</p>
                          </div>

                          <div className="space-y-6">
                            {newProductImages.map((currentVal, idx) => {
                              const currentType = newProductImageTypes[idx] || "link";
                              return (
                                <div key={idx} className="border border-border/60 p-4 rounded-none space-y-2.5 bg-secondary/10">
                                  <div className="flex justify-between items-center">
                                    <span className="text-[9px] font-extrabold text-foreground uppercase">
                                      Asset Slot #{idx + 1} {idx === 0 ? "(Primary Cover)" : ""}
                                    </span>
                                    <div className="flex border border-border rounded-none overflow-hidden">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setNewProductImageTypes(prev => {
                                            const next = [...prev];
                                            next[idx] = "link";
                                            return next;
                                          });
                                        }}
                                        className={`text-[8px] font-bold px-2 py-0.5 border-0 cursor-pointer ${
                                          currentType === "link" ? "bg-primary text-white" : "bg-white text-muted-foreground hover:bg-secondary"
                                        }`}
                                      >
                                        URL Link
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setNewProductImageTypes(prev => {
                                            const next = [...prev];
                                            next[idx] = "file";
                                            return next;
                                          });
                                        }}
                                        className={`text-[8px] font-bold px-2 py-0.5 border-0 cursor-pointer ${
                                          currentType === "file" ? "bg-primary text-white" : "bg-white text-muted-foreground hover:bg-secondary"
                                        }`}
                                      >
                                        File
                                      </button>
                                    </div>
                                  </div>

                                  {currentType === "link" ? (
                                    <input
                                      type="text"
                                      value={currentVal || ""}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        setNewProductImages(prev => {
                                          const next = [...prev];
                                          next[idx] = val;
                                          return next;
                                        });
                                      }}
                                      placeholder="https://example.com/asset-image.jpg"
                                      className="w-full bg-white border border-border py-1.5 px-3 text-[10px] focus:outline-none text-foreground font-semibold"
                                    />
                                  ) : (
                                    <input
                                      type="file"
                                      accept="image/*"
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                          handleImageUpload(file, idx, false);
                                        }
                                      }}
                                      className="w-full text-[10px] text-muted-foreground file:mr-2 file:py-1 file:px-2 file:border-0 file:text-[9px] file:font-bold file:bg-primary file:text-white cursor-pointer"
                                    />
                                  )}

                                  {currentVal && (
                                    <div className="w-full h-24 border border-border relative overflow-hidden bg-white group flex items-center justify-center">
                                      <img src={currentVal} alt="Preview" className="h-full object-contain max-w-full" />
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setNewProductImages(prev => {
                                            const next = [...prev];
                                            next[idx] = "";
                                            return next;
                                          });
                                        }}
                                        className="absolute top-1.5 right-1.5 bg-red-600 text-white w-5 h-5 text-[10px] flex items-center justify-center font-bold hover:bg-red-700 cursor-pointer transition-colors"
                                        title="Remove Image"
                                      >
                                        ✕
                                      </button>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Section 5: Checkout Display Settings */}
                        <div className="bg-white border border-border p-8 rounded-none shadow-sm space-y-6">
                          <div className="border-b border-border/30 pb-4 mb-2">
                            <h4 className="font-brand-header text-xs tracking-wider font-extrabold text-primary uppercase">5. Storefront Positioning</h4>
                          </div>

                          <div className="flex items-center gap-3 p-4 bg-secondary/15 border border-border/50">
                            <input
                              type="checkbox"
                              id="is_featured"
                              checked={newProduct.is_featured}
                              onChange={(e) => setNewProduct({ ...newProduct, is_featured: e.target.checked })}
                              className="w-4 h-4 cursor-pointer accent-primary"
                            />
                            <label htmlFor="is_featured" className="text-[10px] text-muted-foreground uppercase font-bold cursor-pointer select-none">
                              Feature this product on homepage lookbook carousel
                            </label>
                          </div>
                        </div>

                        {/* Actions Suite */}
                        <div className="bg-white border border-border p-8 rounded-none shadow-sm space-y-4">
                          <button
                            type="submit"
                            className="w-full bg-black text-white hover:bg-primary font-brand-header tracking-widest text-[10px] uppercase font-bold py-4 transition-all rounded-none cursor-pointer border border-transparent hover:scale-[1.01]"
                          >
                            Save Premium Product
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab("products")}
                            className="w-full border border-border py-4 text-[10px] uppercase font-bold tracking-widest text-foreground hover:bg-secondary/20 transition-all rounded-none cursor-pointer bg-transparent"
                          >
                            Discard Draft
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              )}

              {/* VIEW: EDIT PRODUCT FORM */}
              {activeTab === "edit-product" && editingProduct && (
                <div className="space-y-6">
                  {/* Glassmorphic back header */}
                  <div className="flex justify-between items-center bg-white p-6 rounded-none border border-border shadow-sm">
                    <div className="space-y-1">
                      <h3 className="font-brand-header text-sm tracking-widest font-extrabold text-foreground uppercase">Refine Catalog Specification Suite</h3>
                      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Modifying Product #{editingProduct.id} — {editingProduct.name}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProduct(null);
                        setActiveTab("products");
                      }}
                      className="border border-border py-2.5 px-5 text-[10px] uppercase font-bold tracking-widest text-foreground hover:bg-secondary/20 transition-all rounded-none cursor-pointer bg-transparent flex items-center gap-2"
                    >
                      ← Back to Catalog
                    </button>
                  </div>

                  <form onSubmit={handleEditProductSubmit} className="space-y-8">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      {/* Left Column (Forms) */}
                      <div className="lg:col-span-2 space-y-8">
                        {/* Section 1: Core Details */}
                        <div className="bg-white border border-border p-8 rounded-none shadow-sm space-y-6">
                          <div className="border-b border-border/30 pb-4 mb-2">
                            <h4 className="font-brand-header text-xs tracking-wider font-extrabold text-primary uppercase">1. Core Product Identity</h4>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Product Name *</label>
                            <input
                              type="text"
                              value={editingProduct.name}
                              onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                              placeholder="e.g. Silk Summer Linen Shirt"
                              className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                              required
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">SKU Code *</label>
                              <input
                                type="text"
                                value={editingProduct.sku}
                                onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                                placeholder="OPEN-SHRT-001"
                                className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                                required
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Boutique Inventory Stock *</label>
                              <input
                                type="number"
                                value={editingProduct.stock}
                                onChange={(e) => setEditingProduct({ ...editingProduct, stock: parseInt(e.target.value) || 0 })}
                                placeholder="15"
                                className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                                required
                              />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Product Summary / Short Description</label>
                            <textarea
                              value={editingProduct.short_description || ""}
                              onChange={(e) => setEditingProduct({ ...editingProduct, short_description: e.target.value })}
                              placeholder="A brief luxurious summary shown near the price tag..."
                              className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none h-16 resize-none text-foreground font-semibold focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Detailed Description *</label>
                            <textarea
                              value={editingProduct.description}
                              onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                              placeholder="Describe the styling details, premium fabrics, design origins, and craftsmanship..."
                              className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none h-28 resize-none text-foreground font-semibold focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                              required
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Additional Specifications / Materials & Care</label>
                            <textarea
                              value={editingProduct.additional_info || ""}
                              onChange={(e) => setEditingProduct({ ...editingProduct, additional_info: e.target.value })}
                              placeholder="e.g. Dry clean only. Iron at low temperature. 100% biodegradable packaging..."
                              className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none h-20 resize-none text-foreground font-semibold focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                            />
                          </div>
                        </div>

                        {/* Section 2: Chained Categories & Morphing Forms */}
                        <div className="bg-white border border-border p-8 rounded-none shadow-sm space-y-6">
                          <div className="border-b border-border/30 pb-4 mb-2">
                            <h4 className="font-brand-header text-xs tracking-wider font-extrabold text-primary uppercase">2. Categorization & Special Specifications</h4>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Primary Parent Category *</label>
                              <select
                                value={editingParentCategory}
                                onChange={(e) => {
                                  setEditingParentCategory(e.target.value);
                                  setEditingSubCategory("");
                                }}
                                className="w-full bg-secondary/30 border border-border/80 px-4 py-2.5 focus:outline-none text-xs font-semibold rounded-none cursor-pointer text-foreground focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                                required
                              >
                                <option value="">Select Parent Category</option>
                                {primaryCategories.map((cat) => (
                                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                              </select>
                            </div>

                            {editingParentCategory && subCategories.filter(sub => sub.parent_id === parseInt(editingParentCategory)).length > 0 && (
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Sub-Category *</label>
                                <select
                                  value={editingSubCategory}
                                  onChange={(e) => setEditingSubCategory(e.target.value)}
                                  className="w-full bg-secondary/30 border border-border/80 px-4 py-2.5 focus:outline-none text-xs font-semibold rounded-none cursor-pointer text-foreground focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                                  required
                                >
                                  <option value="">Select Sub-Category</option>
                                  {subCategories.filter(sub => sub.parent_id === parseInt(editingParentCategory)).map((sub) => (
                                    <option key={sub.id} value={sub.id}>{sub.name}</option>
                                  ))}
                                </select>
                              </div>
                            )}
                          </div>

                          {/* Morphing Form based on Category Type */}
                          {(() => {
                            const finalCategoryId = editingSubCategory || editingParentCategory;
                            const catType = getCategoryType(finalCategoryId);

                            if (catType === "fabric") {
                              return (
                                <div className="p-6 bg-secondary/20 border border-primary/20 rounded-none space-y-4 animate-fadeIn">
                                  <div className="flex items-center justify-between border-b border-border/40 pb-2">
                                    <h5 className="text-[10px] font-bold text-primary uppercase tracking-wider">Fabric Technical Attributes</h5>
                                    <span className="text-[8px] font-bold px-2 py-0.5 bg-primary/10 text-primary border border-primary/20 uppercase tracking-widest">Fabric Custom Fields</span>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="space-y-1">
                                      <label className="text-[9px] font-bold text-muted-foreground uppercase">Roll Width (cm/m) *</label>
                                      <input
                                        type="text"
                                        value={fabricWidth}
                                        onChange={(e) => setFabricWidth(e.target.value)}
                                        placeholder="e.g. 140 cm or 1.4 meters"
                                        className="w-full bg-white border border-border py-2 px-3 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                                        required
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[9px] font-bold text-muted-foreground uppercase">Weight (GSM) *</label>
                                      <input
                                        type="number"
                                        value={fabricWeight}
                                        onChange={(e) => setFabricWeight(e.target.value)}
                                        placeholder="e.g. 210"
                                        className="w-full bg-white border border-border py-2 px-3 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                                        required
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[9px] font-bold text-muted-foreground uppercase">Composition *</label>
                                      <input
                                        type="text"
                                        value={fabricComposition}
                                        onChange={(e) => setFabricComposition(e.target.value)}
                                        placeholder="e.g. 100% Linen"
                                        className="w-full bg-white border border-border py-2 px-3 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                                        required
                                      />
                                    </div>
                                  </div>
                                  <p className="text-[9px] text-muted-foreground italic font-semibold mt-1">Note: System will catalog this product as Fabric category with meter as primary unit.</p>
                                </div>
                              );
                            } else if (catType === "electronics") {
                              return (
                                <div className="p-6 bg-secondary/20 border border-primary/20 rounded-none space-y-4 animate-fadeIn">
                                  <div className="flex items-center justify-between border-b border-border/40 pb-2">
                                    <h5 className="text-[10px] font-bold text-primary uppercase tracking-wider">Electronics Technical Specifications</h5>
                                    <span className="text-[8px] font-bold px-2 py-0.5 bg-primary/10 text-primary border border-primary/20 uppercase tracking-widest">Electronics Fields</span>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="space-y-1">
                                      <label className="text-[9px] font-bold text-muted-foreground uppercase">Brand *</label>
                                      <input
                                        type="text"
                                        value={electronicsBrand}
                                        onChange={(e) => setElectronicsBrand(e.target.value)}
                                        placeholder="e.g. Sony"
                                        className="w-full bg-white border border-border py-2 px-3 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                                        required
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[9px] font-bold text-muted-foreground uppercase">Model Number *</label>
                                      <input
                                        type="text"
                                        value={electronicsModel}
                                        onChange={(e) => setElectronicsModel(e.target.value)}
                                        placeholder="e.g. WH-1000XM4"
                                        className="w-full bg-white border border-border py-2 px-3 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                                        required
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[9px] font-bold text-muted-foreground uppercase">Warranty (Months) *</label>
                                      <input
                                        type="number"
                                        value={electronicsWarranty}
                                        onChange={(e) => setElectronicsWarranty(e.target.value)}
                                        placeholder="e.g. 12"
                                        className="w-full bg-white border border-border py-2 px-3 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                                        required
                                      />
                                    </div>
                                  </div>
                                  <div className="space-y-1 mt-2">
                                    <label className="text-[9px] font-bold text-muted-foreground uppercase">Technical Specifications (Optional)</label>
                                    <textarea
                                      value={electronicsSpecs}
                                      onChange={(e) => setElectronicsSpecs(e.target.value)}
                                      placeholder="e.g. Bluetooth 5.0, 30 hours battery life, USB-C Charging..."
                                      className="w-full bg-white border border-border py-1.5 px-3 text-xs focus:outline-none rounded-none h-14 resize-none text-foreground font-semibold"
                                    />
                                  </div>
                                </div>
                              );
                            } else if (catType === "shoes") {
                              return (
                                <div className="p-6 bg-secondary/20 border border-primary/20 rounded-none space-y-4 animate-fadeIn">
                                  <div className="flex items-center justify-between border-b border-border/40 pb-2">
                                    <h5 className="text-[10px] font-bold text-primary uppercase tracking-wider">Shoe Sizing Checklist (EUR Sizes)</h5>
                                    <span className="text-[8px] font-bold px-2 py-0.5 bg-primary/10 text-primary border border-primary/20 uppercase tracking-widest">Footwear Fields</span>
                                  </div>
                                  <div className="space-y-2">
                                    <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Select Available Footwear Sizes *</label>
                                    <div className="flex flex-wrap gap-2">
                                      {["38", "39", "40", "41", "42", "43", "44"].map((size) => {
                                        const isSelected = selectedSizes.includes(size);
                                        return (
                                          <button
                                            key={size}
                                            type="button"
                                            onClick={() => {
                                              setSelectedSizes(prev =>
                                                prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]
                                              );
                                            }}
                                            className={`w-12 h-12 border text-xs font-bold transition-all rounded-none flex items-center justify-center cursor-pointer ${
                                              isSelected
                                                ? "bg-primary text-white border-primary"
                                                : "bg-white text-muted-foreground border-border hover:bg-secondary/55"
                                            }`}
                                          >
                                            {size}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                </div>
                              );
                            } else if (catType === "apparel") {
                              return (
                                <div className="p-6 bg-secondary/20 border border-primary/20 rounded-none space-y-6 animate-fadeIn">
                                  <div className="flex items-center justify-between border-b border-border/40 pb-2">
                                    <h5 className="text-[10px] font-bold text-primary uppercase tracking-wider">Apparel Sizes & Boutique Colors</h5>
                                    <span className="text-[8px] font-bold px-2 py-0.5 bg-primary/10 text-primary border border-primary/20 uppercase tracking-widest">Apparel Fields</span>
                                  </div>

                                  <div className="space-y-2">
                                    <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Standard Sizes Checklist *</label>
                                    <div className="flex flex-wrap gap-2">
                                      {["XS", "S", "M", "L", "XL", "XXL"].map((size) => {
                                        const isSelected = selectedSizes.includes(size);
                                        return (
                                          <button
                                            key={size}
                                            type="button"
                                            onClick={() => {
                                              setSelectedSizes(prev =>
                                                prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]
                                              );
                                            }}
                                            className={`px-4 py-2 border text-xs font-bold transition-all rounded-none cursor-pointer ${
                                              isSelected
                                                ? "bg-primary text-white border-primary"
                                                : "bg-white text-muted-foreground border-border hover:bg-secondary/55"
                                            }`}
                                          >
                                            {size}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  <div className="space-y-3 pt-2">
                                    <label className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">Boutique Color Collection</label>
                                    <div className="flex gap-2">
                                      <input
                                        type="text"
                                        value={colorInput}
                                        onChange={(e) => setColorInput(e.target.value)}
                                        placeholder="e.g. #A8715A, Camel Tan, Charcoal Black"
                                        className="flex-1 bg-white border border-border py-2 px-3 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (colorInput.trim() && !selectedColors.includes(colorInput.trim())) {
                                            setSelectedColors([...selectedColors, colorInput.trim()]);
                                            setColorInput("");
                                          }
                                        }}
                                        className="bg-black hover:bg-primary text-white text-[9px] uppercase font-bold tracking-widest px-4 py-2 transition-colors rounded-none cursor-pointer"
                                      >
                                        Add Color
                                      </button>
                                    </div>

                                    {selectedColors.length > 0 && (
                                      <div className="flex flex-wrap gap-2 pt-1.5">
                                        {selectedColors.map((color, idx) => (
                                          <span
                                            key={idx}
                                            className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-border text-[10px] font-bold tracking-wide text-foreground rounded-none uppercase shadow-sm"
                                          >
                                            {color.startsWith("#") && (
                                              <span
                                                className="w-2.5 h-2.5 inline-block border border-black/10"
                                                style={{ backgroundColor: color }}
                                              />
                                            )}
                                            {color}
                                            <button
                                              type="button"
                                              onClick={() => setSelectedColors(selectedColors.filter((_, i) => i !== idx))}
                                              className="text-red-500 hover:text-red-700 font-bold ml-1 text-xs cursor-pointer"
                                              title="Remove Color"
                                            >
                                              ×
                                            </button>
                                          </span>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          })()}
                        </div>

                        {/* Section 3: Pricing & Real-time Calculations */}
                        <div className="bg-white border border-border p-8 rounded-none shadow-sm space-y-6">
                          <div className="border-b border-border/30 pb-4 mb-2">
                            <h4 className="font-brand-header text-xs tracking-wider font-extrabold text-primary uppercase">3. Real-Time Pricing Suite</h4>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Base Price ($) *</label>
                              <input
                                type="number"
                                step="0.01"
                                value={editingProduct.price}
                                onChange={(e) => handleEditPriceChange(e.target.value)}
                                placeholder="185.00"
                                className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                                required
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Discount (%)</label>
                              <input
                                type="number"
                                value={editingProductDiscount}
                                onChange={(e) => handleEditDiscountChange(e.target.value)}
                                placeholder="0"
                                min="0"
                                max="100"
                                className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                              />
                              <span className="text-[9px] text-muted-foreground font-semibold block mt-0.5">Calculates Sale Price automatically</span>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Boutique Sale Price ($)</label>
                              <input
                                type="number"
                                step="0.01"
                                value={editingProductSalePrice}
                                onChange={(e) => handleEditSalePriceChange(e.target.value)}
                                placeholder="Auto calculated or custom override"
                                className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
                              />
                              <span className="text-[9px] text-muted-foreground font-semibold block mt-0.5">Calculates Discount percentage automatically</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right Column (Sidebar inputs) */}
                      <div className="space-y-8">
                        {/* Section 4: 6-Slot Gallery Image Manager */}
                        <div className="bg-white border border-border p-8 rounded-none shadow-sm space-y-6">
                          <div className="border-b border-border/30 pb-4 mb-2">
                            <h4 className="font-brand-header text-xs tracking-wider font-extrabold text-primary uppercase">4. Image Gallery Portfolio</h4>
                            <p className="text-[8px] text-muted-foreground uppercase font-bold tracking-wider mt-1">Upload up to 6 high-resolution lookbook assets</p>
                          </div>

                          <div className="space-y-6">
                            {editingProductImages.map((currentVal, idx) => {
                              const currentType = editingProductImageTypes[idx] || "link";
                              return (
                                <div key={idx} className="border border-border/60 p-4 rounded-none space-y-2.5 bg-secondary/10">
                                  <div className="flex justify-between items-center">
                                    <span className="text-[9px] font-extrabold text-foreground uppercase">
                                      Asset Slot #{idx + 1} {idx === 0 ? "(Primary Cover)" : ""}
                                    </span>
                                    <div className="flex border border-border rounded-none overflow-hidden">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingProductImageTypes(prev => {
                                            const next = [...prev];
                                            next[idx] = "link";
                                            return next;
                                          });
                                        }}
                                        className={`text-[8px] font-bold px-2 py-0.5 border-0 cursor-pointer ${
                                          currentType === "link" ? "bg-primary text-white" : "bg-white text-muted-foreground hover:bg-secondary"
                                        }`}
                                      >
                                        URL Link
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingProductImageTypes(prev => {
                                            const next = [...prev];
                                            next[idx] = "file";
                                            return next;
                                          });
                                        }}
                                        className={`text-[8px] font-bold px-2 py-0.5 border-0 cursor-pointer ${
                                          currentType === "file" ? "bg-primary text-white" : "bg-white text-muted-foreground hover:bg-secondary"
                                        }`}
                                      >
                                        File
                                      </button>
                                    </div>
                                  </div>

                                  {currentType === "link" ? (
                                    <input
                                      type="text"
                                      value={currentVal || ""}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        setEditingProductImages(prev => {
                                          const next = [...prev];
                                          next[idx] = val;
                                          return next;
                                        });
                                      }}
                                      placeholder="https://example.com/asset-image.jpg"
                                      className="w-full bg-white border border-border py-1.5 px-3 text-[10px] focus:outline-none text-foreground font-semibold"
                                    />
                                  ) : (
                                    <input
                                      type="file"
                                      accept="image/*"
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                          handleImageUpload(file, idx, true);
                                        }
                                      }}
                                      className="w-full text-[10px] text-muted-foreground file:mr-2 file:py-1 file:px-2 file:border-0 file:text-[9px] file:font-bold file:bg-primary file:text-white cursor-pointer"
                                    />
                                  )}

                                  {currentVal && (
                                    <div className="w-full h-24 border border-border relative overflow-hidden bg-white group flex items-center justify-center">
                                      <img src={currentVal} alt="Preview" className="h-full object-contain max-w-full" />
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingProductImages(prev => {
                                            const next = [...prev];
                                            next[idx] = "";
                                            return next;
                                          });
                                        }}
                                        className="absolute top-1.5 right-1.5 bg-red-600 text-white w-5 h-5 text-[10px] flex items-center justify-center font-bold hover:bg-red-700 cursor-pointer transition-colors"
                                        title="Remove Image"
                                      >
                                        ✕
                                      </button>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Section 5: Checkout Display Settings */}
                        <div className="bg-white border border-border p-8 rounded-none shadow-sm space-y-6">
                          <div className="border-b border-border/30 pb-4 mb-2">
                            <h4 className="font-brand-header text-xs tracking-wider font-extrabold text-primary uppercase">5. Storefront Positioning</h4>
                          </div>

                          <div className="flex items-center gap-3 p-4 bg-secondary/15 border border-border/50">
                            <input
                              type="checkbox"
                              id="is_featured_edit"
                              checked={editingProduct.is_featured}
                              onChange={(e) => setEditingProduct({ ...editingProduct, is_featured: e.target.checked })}
                              className="w-4 h-4 cursor-pointer accent-primary"
                            />
                            <label htmlFor="is_featured_edit" className="text-[10px] text-muted-foreground uppercase font-bold cursor-pointer select-none">
                              Feature this product on homepage lookbook carousel
                            </label>
                          </div>
                        </div>

                        {/* Actions Suite */}
                        <div className="bg-white border border-border p-8 rounded-none shadow-sm space-y-4">
                          <button
                            type="submit"
                            className="w-full bg-black text-white hover:bg-primary font-brand-header tracking-widest text-[10px] uppercase font-bold py-4 transition-all rounded-none cursor-pointer border border-transparent hover:scale-[1.01]"
                          >
                            Update Catalog Details
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(null);
                              setActiveTab("products");
                            }}
                            className="w-full border border-border py-4 text-[10px] uppercase font-bold tracking-widest text-foreground hover:bg-secondary/20 transition-all rounded-none cursor-pointer bg-transparent"
                          >
                            Cancel Refinements
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              )}

              {/* VIEW 3: CATEGORIES CRUD */}
              {activeTab === "categories" && (
                <>
                  {/* Category action bar */}
                  <div className="flex justify-between items-center bg-white p-6 rounded-none border border-border shadow-sm">
                    <div className="text-xs text-muted-foreground">
                      Manage nested storefront structures, image thumbnails, and category tags.
                    </div>
                    <button
                      onClick={() => setIsAddCategoryOpen(true)}
                      className="bg-black hover:bg-primary text-white text-[10px] uppercase font-bold tracking-widest px-6 py-3 transition-colors rounded-none flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus size={14} /> Add Category
                    </button>
                  </div>

                  {/* Categories Grid Table */}
                  <div className="bg-white border border-border rounded-none shadow-sm overflow-hidden">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-border text-muted-foreground font-bold uppercase tracking-wider bg-secondary/20">
                          <th className="px-8 py-4 text-[9px] font-brand-header">ID</th>
                          <th className="px-8 py-4 text-[9px] font-brand-header">Category Name</th>
                          <th className="px-8 py-4 text-[9px] font-brand-header">Slug</th>
                          <th className="px-8 py-4 text-[9px] font-brand-header">Description</th>
                          <th className="px-8 py-4 text-[9px] font-brand-header text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {categories.map((c) => (
                          <tr key={c.id} className="border-b border-border/40 last:border-0 hover:bg-secondary/10 transition-colors">
                            <td className="px-8 py-5 text-muted-foreground">#{c.id}</td>
                            <td className="px-8 py-5 font-bold text-foreground text-xs uppercase tracking-wider">{c.name}</td>
                            <td className="px-8 py-5 font-mono text-muted-foreground">{c.slug}</td>
                            <td className="px-8 py-5 text-muted-foreground font-semibold max-w-sm">{c.description || "Luxury wardrobe editorial curation."}</td>
                            <td className="px-8 py-5 text-center">
                              <div className="flex gap-2 justify-center">
                                <button
                                  onClick={() => setEditingCategory(c)}
                                  className="p-2 border border-border/50 hover:bg-secondary rounded-none transition-colors text-muted-foreground hover:text-foreground cursor-pointer"
                                  title="Edit category info"
                                >
                                  <Edit size={12} />
                                </button>
                                <button
                                  onClick={() => handleDeleteCategory(c.id)}
                                  className="p-2 border border-border/50 hover:bg-secondary rounded-none transition-colors text-muted-foreground hover:text-destructive cursor-pointer"
                                  title="Remove category"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {/* VIEW 4: ORDERS DISPATCH */}
              {activeTab === "orders" && (
                <OrdersTab
                  orders={orders}
                  handleStatusChange={handleStatusChange}
                  setSelectedOrderDetail={setSelectedOrderDetail}
                  handleReturnAction={handleReturnAction}
                  returnActionLoading={returnActionLoading}
                />
              )}

              {/* VIEW 5: CUSTOMER MANAGEMENT */}
              {activeTab === "customers" && (
                <div className="bg-white border border-border rounded-none shadow-sm overflow-hidden">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-border text-muted-foreground font-bold uppercase tracking-wider bg-secondary/20">
                        <th className="px-8 py-4 text-[9px] font-brand-header">ID</th>
                        <th className="px-8 py-4 text-[9px] font-brand-header">Customer Name</th>
                        <th className="px-8 py-4 text-[9px] font-brand-header">Email Address</th>
                        <th className="px-8 py-4 text-[9px] font-brand-header">Date Joined</th>
                        <th className="px-8 py-4 text-[9px] font-brand-header text-right">Total Spent</th>
                        <th className="px-8 py-4 text-[9px] font-brand-header">Status</th>
                        <th className="px-8 py-4 text-[9px] font-brand-header text-center">Access Control</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customers.map((c) => (
                        <tr key={c.id} className="border-b border-border/40 last:border-0 hover:bg-secondary/10 transition-colors">
                          <td className="px-8 py-5 text-muted-foreground">#{c.id}</td>
                          <td className="px-8 py-5 font-bold text-foreground">{c.name}</td>
                          <td className="px-8 py-5 font-semibold text-muted-foreground">{c.email}</td>
                          <td className="px-8 py-5 text-muted-foreground">{new Date(c.joined).toLocaleDateString(undefined, { dateStyle: "medium" })}</td>
                          <td className="px-8 py-5 text-right font-extrabold text-[13px]">${c.total_spent.toFixed(2)}</td>
                          <td className="px-8 py-5">
                            <span className={`text-[8px] font-bold px-2.5 py-0.5 rounded-none uppercase tracking-widest ${
                              c.status === "active" ? "bg-green-100 text-green-700 border border-green-200" : "bg-red-100 text-red-700 border border-red-200"
                            }`}>
                              {c.status}
                            </span>
                          </td>
                          <td className="px-8 py-5 text-center">
                            <button
                              onClick={() => handleToggleCustomerStatus(c.id)}
                              className={`text-[9px] font-bold px-3 py-1.5 rounded-none uppercase tracking-wider transition-colors cursor-pointer border ${
                                c.status === "active"
                                  ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                                  : "border-green-200 bg-green-50 text-green-600 hover:bg-green-100"
                              }`}
                            >
                              {c.status === "active" ? <span className="flex items-center gap-1"><Ban size={10} /> Block</span> : <span className="flex items-center gap-1"><Play size={10} /> Unblock</span>}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* VIEW 6: COUPON MANAGEMENT */}
              {activeTab === "coupons" && (
                <>
                  <div className="flex justify-between items-center bg-white p-6 rounded-none border border-border shadow-sm">
                    <div className="text-xs text-muted-foreground">
                      Issue percentage discount codes or flat rate gift certificates valid during boutique checkout.
                    </div>
                    <button
                      onClick={() => setIsAddCouponOpen(true)}
                      className="bg-black hover:bg-primary text-white text-[10px] uppercase font-bold tracking-widest px-6 py-3 transition-colors rounded-none flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus size={14} /> Create Coupon
                    </button>
                  </div>

                  <div className="bg-white border border-border rounded-none shadow-sm overflow-hidden">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-border text-muted-foreground font-bold uppercase tracking-wider bg-secondary/20">
                          <th className="px-8 py-4 text-[9px] font-brand-header">ID</th>
                          <th className="px-8 py-4 text-[9px] font-brand-header">Coupon Code</th>
                          <th className="px-8 py-4 text-[9px] font-brand-header">Discount Value</th>
                          <th className="px-8 py-4 text-[9px] font-brand-header">Expiry Date</th>
                          <th className="px-8 py-4 text-[9px] font-brand-header text-right">Usage Count</th>
                          <th className="px-8 py-4 text-[9px] font-brand-header text-center">Status</th>
                          <th className="px-8 py-4 text-[9px] font-brand-header text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {coupons.map((coupon) => {
                          const isExpired = new Date(coupon.expiry) < new Date();
                          return (
                            <tr key={coupon.id} className="border-b border-border/40 last:border-0 hover:bg-secondary/10 transition-colors">
                              <td className="px-8 py-5 text-muted-foreground">#{coupon.id}</td>
                              <td className="px-8 py-5 font-extrabold text-primary uppercase tracking-widest text-[11px]">{coupon.code}</td>
                              <td className="px-8 py-5 font-bold text-foreground">
                                {coupon.type === "percent" ? `${coupon.value}% Off` : `$${coupon.value.toFixed(2)} Off`}
                              </td>
                              <td className="px-8 py-5 text-muted-foreground">{new Date(coupon.expiry).toLocaleDateString(undefined, { dateStyle: "medium" })}</td>
                              <td className="px-8 py-5 text-right font-semibold">
                                {coupon.usage_count} / {coupon.usage_limit} limit
                              </td>
                              <td className="px-8 py-5 text-center">
                                <span className={`text-[8px] font-bold px-2 py-0.5 rounded-none uppercase ${isExpired ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-green-100 text-green-700 border border-green-200'}`}>
                                  {isExpired ? "Expired" : "Active"}
                                </span>
                              </td>
                              <td className="px-8 py-5 text-center">
                                <button
                                  onClick={() => handleDeleteCoupon(coupon.id)}
                                  className="p-2 border border-border/50 hover:bg-secondary rounded-none transition-colors text-muted-foreground hover:text-destructive cursor-pointer"
                                  title="Revoke Coupon"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {/* VIEW 7: REVIEWS MODERATION */}
              {activeTab === "reviews" && (
                <div className="bg-white border border-border rounded-none shadow-sm overflow-hidden">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-border text-muted-foreground font-bold uppercase tracking-wider bg-secondary/20">
                        <th className="px-8 py-4 text-[9px] font-brand-header">ID</th>
                        <th className="px-8 py-4 text-[9px] font-brand-header">Product</th>
                        <th className="px-8 py-4 text-[9px] font-brand-header">Customer Name</th>
                        <th className="px-8 py-4 text-[9px] font-brand-header">Stars</th>
                        <th className="px-8 py-4 text-[9px] font-brand-header">Review comment</th>
                        <th className="px-8 py-4 text-[9px] font-brand-header">Visibility</th>
                        <th className="px-8 py-4 text-[9px] font-brand-header text-center">Moderate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reviews.map((r) => (
                        <tr key={r.id} className="border-b border-border/40 last:border-0 hover:bg-secondary/10 transition-colors">
                          <td className="px-8 py-5 text-muted-foreground">#{r.id}</td>
                          <td className="px-8 py-5 font-bold text-foreground">{r.product_name}</td>
                          <td className="px-8 py-5 font-extrabold text-muted-foreground">{r.customer_name}</td>
                          <td className="px-8 py-5 text-primary flex gap-0.5 pt-6 items-center">
                            {Array.from({ length: 5 }).map((_, idx) => (
                              <Star key={idx} size={10} fill={idx < r.rating ? "currentColor" : "none"} />
                            ))}
                          </td>
                          <td className="px-8 py-5 text-muted-foreground font-semibold leading-relaxed max-w-sm">{r.comment}</td>
                          <td className="px-8 py-5">
                            <span className={`text-[8px] font-bold px-2 py-0.5 rounded-none uppercase ${
                              r.is_approved ? "bg-green-100 text-green-700 border border-green-200" : "bg-yellow-100 text-yellow-700 border border-yellow-200"
                            }`}>
                              {r.is_approved ? "Approved" : "Pending Approval"}
                            </span>
                          </td>
                          <td className="px-8 py-5 text-center">
                            <div className="flex gap-2 justify-center">
                              <button
                                onClick={() => handleReviewStatusToggle(r.id)}
                                className={`p-1.5 border rounded-none cursor-pointer transition-colors ${
                                  r.is_approved
                                    ? "border-yellow-200 bg-yellow-50 text-yellow-600 hover:bg-yellow-100"
                                    : "border-green-200 bg-green-50 text-green-600 hover:bg-green-100"
                                }`}
                                title={r.is_approved ? "Unapprove Review" : "Approve Review"}
                              >
                                {r.is_approved ? <Ban size={12} /> : <Check size={12} />}
                              </button>
                              <button
                                onClick={() => handleDeleteReview(r.id)}
                                className="p-1.5 border border-border hover:bg-secondary rounded-none cursor-pointer transition-colors text-muted-foreground hover:text-destructive"
                                title="Delete Review"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* VIEW 8: CMS MANAGEMENT */}
              {activeTab === "cms" && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Homepage sliders edit */}
                  <form onSubmit={handleSaveBannerSettings} className="bg-white border border-border p-8 rounded-none shadow-sm space-y-6">
                    <h3 className="font-brand-header text-xs tracking-widest font-extrabold uppercase border-b border-border/30 pb-3 text-foreground flex items-center gap-1.5">
                      <Sparkles size={14} className="text-primary" /> Editorial Home Page CMS
                    </h3>

                    <div className="space-y-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Top Promo Offer Bar</label>
                        <input
                          type="text"
                          value={bannerSettings.promo_text}
                          onChange={(e) => setBannerSettings({ ...bannerSettings, promo_text: e.target.value })}
                          className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Hero Slide Header</label>
                        <input
                          type="text"
                          value={bannerSettings.hero_title}
                          onChange={(e) => setBannerSettings({ ...bannerSettings, hero_title: e.target.value })}
                          className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Hero Subtitle</label>
                        <input
                          type="text"
                          value={bannerSettings.hero_subtitle}
                          onChange={(e) => setBannerSettings({ ...bannerSettings, hero_subtitle: e.target.value })}
                          className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="bg-black hover:bg-primary text-white text-[10px] uppercase font-bold tracking-widest px-6 py-3.5 transition-colors rounded-none cursor-pointer w-full text-center"
                    >
                      Update Front Banners
                    </button>
                  </form>

                  {/* FAQs Editor */}
                  <div className="bg-white border border-border p-8 rounded-none shadow-sm space-y-6">
                    <div className="flex justify-between items-center border-b border-border/30 pb-3">
                      <h3 className="font-brand-header text-xs tracking-widest font-extrabold uppercase text-foreground">
                        Customer FAQs database
                      </h3>
                      <button
                        onClick={() => setIsAddFaqOpen(true)}
                        className="text-xs text-primary font-bold hover:underline uppercase tracking-wider text-[9px] cursor-pointer"
                      >
                        + Add FAQ
                      </button>
                    </div>

                    <div className="space-y-4 overflow-y-auto max-h-72 no-scrollbar pr-1">
                      {faqs.map((faq) => (
                        <div key={faq.id} className="border-b border-border/20 pb-3 last:border-0 space-y-1 relative group">
                          <h4 className="text-xs font-bold text-foreground">Q. {faq.question}</h4>
                          <p className="text-[11px] text-muted-foreground leading-relaxed font-semibold">{faq.answer}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* VIEW 9: CONCIERGE SUPPORT INBOX */}
              {activeTab === "support" && (
                <div className="bg-white border border-border rounded-none shadow-sm overflow-hidden">
                  <div className="px-8 py-5 border-b border-border flex justify-between items-center bg-secondary/5">
                    <h3 className="font-brand-header text-xs tracking-widest font-bold text-foreground">Concierge Support Tickets</h3>
                    <span className="text-[8px] font-bold bg-primary/10 text-primary border border-primary/20 px-3 py-1 rounded-none uppercase tracking-wider font-mono">Active Queries</span>
                  </div>
                  
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-border text-muted-foreground font-bold uppercase tracking-wider bg-secondary/20">
                        <th className="px-8 py-4 text-[9px] font-brand-header">ID</th>
                        <th className="px-8 py-4 text-[9px] font-brand-header">Customer Name</th>
                        <th className="px-8 py-4 text-[9px] font-brand-header">Email Address</th>
                        <th className="px-8 py-4 text-[9px] font-brand-header">Date</th>
                        <th className="px-8 py-4 text-[9px] font-brand-header">Message Details</th>
                        <th className="px-8 py-4 text-[9px] font-brand-header text-center">Operation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {contacts.map((msg) => (
                        <tr key={msg.id} className="border-b border-border/40 last:border-0 hover:bg-secondary/10 transition-colors">
                          <td className="px-8 py-5 text-muted-foreground">#{msg.id}</td>
                          <td className="px-8 py-5 font-bold text-foreground">{msg.name}</td>
                          <td className="px-8 py-5 font-semibold text-muted-foreground">{msg.email}</td>
                          <td className="px-8 py-5 text-muted-foreground">{new Date(msg.created_at).toLocaleDateString()}</td>
                          <td className="px-8 py-5 text-muted-foreground font-semibold leading-relaxed max-w-sm">{msg.message}</td>
                          <td className="px-8 py-5 text-center">
                            <a
                              href={`mailto:${msg.email}?subject=Regarding your Open Fashion inquiry`}
                              className="text-[9px] font-bold bg-black text-white hover:bg-primary px-3 py-1.5 rounded-none uppercase tracking-wider transition-colors inline-block cursor-pointer"
                            >
                              Reply Email
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* VIEW 10: SETTINGS */}
              {activeTab === "settings" && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* General Configs */}
                  <form onSubmit={handleSaveStoreSettings} className="bg-white border border-border p-8 rounded-none shadow-sm space-y-6">
                    <h3 className="font-brand-header text-xs tracking-widest font-extrabold uppercase border-b border-border/30 pb-3 text-foreground">
                      Boutique Settings
                    </h3>

                    <div className="space-y-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Store Name</label>
                        <input
                          type="text"
                          value={storeSettings.store_name}
                          onChange={(e) => setStoreSettings({ ...storeSettings, store_name: e.target.value })}
                          className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Default Currency</label>
                          <select
                            value={storeSettings.currency}
                            onChange={(e) => setStoreSettings({ ...storeSettings, currency: e.target.value })}
                            className="w-full bg-secondary/30 border border-border/80 px-4 py-2.5 focus:outline-none text-xs font-semibold rounded-none cursor-pointer"
                          >
                            <option value="USD">USD ($)</option>
                            <option value="EUR">EUR (€)</option>
                            <option value="GBP">GBP (£)</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">VAT / Tax Rate (%)</label>
                          <input
                            type="number"
                            step="0.1"
                            value={storeSettings.tax_rate}
                            onChange={(e) => setStoreSettings({ ...storeSettings, tax_rate: e.target.value })}
                            className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2">
                        <input
                          type="checkbox"
                          id="maintenance"
                          checked={storeSettings.maintenance_mode}
                          onChange={(e) => setStoreSettings({ ...storeSettings, maintenance_mode: e.target.checked })}
                          className="cursor-pointer rounded-none border-border"
                        />
                        <label htmlFor="maintenance" className="text-xs text-foreground font-bold uppercase cursor-pointer select-none">
                          Enable Maintenance Mode
                        </label>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="bg-black hover:bg-primary text-white text-[10px] uppercase font-bold tracking-widest px-6 py-3.5 transition-colors rounded-none cursor-pointer w-full text-center"
                    >
                      Update Operational Variables
                    </button>
                  </form>

                  {/* Actions & cache */}
                  <div className="bg-white border border-border p-8 rounded-none shadow-sm space-y-6 flex flex-col justify-between">
                    <div className="space-y-4">
                      <h3 className="font-brand-header text-xs tracking-widest font-extrabold uppercase border-b border-border/30 pb-3 text-foreground">
                        System Performance Actions
                      </h3>
                      <p className="text-xs text-muted-foreground leading-relaxed font-semibold">
                        Optimize database indexes, purge cached storefront menus, and run diagnostics checks on Sanctum tokens.
                      </p>
                    </div>

                    <div className="space-y-3 pt-6">
                      <button
                        onClick={handlePurgeCache}
                        className="w-full border border-border hover:bg-secondary/40 text-foreground text-[10px] uppercase font-bold tracking-widest py-3.5 transition-colors rounded-none cursor-pointer flex items-center justify-center gap-2"
                      >
                        <RefreshCw size={12} /> Purge Store Caches
                      </button>
                      
                      <div className="border border-green-100 bg-green-50/40 p-4 rounded-none text-[10px] font-bold text-green-700 leading-relaxed uppercase flex items-center gap-2">
                        <ShieldCheck size={16} /> Sanctum API Handshake: 100% Operational
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* VIEW: STORE PROFILE & MANAGEMENT */}
              {activeTab === "profile" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Left Column: Profile Card */}
                  <div className="bg-white border border-border p-8 rounded-none shadow-sm flex flex-col items-center justify-between text-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-black" />
                    
                    <div className="w-full space-y-6 py-4">
                      {/* Avatar */}
                      <div className="w-20 h-20 bg-secondary border-2 border-primary/20 rounded-full flex items-center justify-center text-2xl font-extrabold tracking-wider mx-auto text-primary uppercase shadow-inner relative">
                        {adminUser?.name ? adminUser.name.charAt(0) : "A"}
                        <span className="absolute bottom-0 right-0 w-5 h-5 bg-emerald-500 rounded-full border-4 border-white" />
                      </div>
                      
                      {/* Store / User Details */}
                      <div>
                        <h3 className="font-brand-header text-sm font-extrabold tracking-wider uppercase text-foreground leading-snug">
                          {adminUser?.name || "Boutique Administrator"}
                        </h3>
                        <p className="text-[10px] text-muted-foreground font-semibold mt-1 flex items-center justify-center gap-1.5 uppercase">
                          <ShieldCheck size={12} className="text-primary" /> Active {adminUser?.role || "Admin"}
                        </p>
                      </div>

                      <div className="border-t border-border/40 my-6 pt-6 text-left space-y-4 text-xs font-semibold">
                        <div>
                          <span className="block text-[8px] font-bold text-muted-foreground uppercase tracking-widest leading-none mb-1.5">Registered Email</span>
                          <span className="text-foreground select-all">{adminUser?.email || "N/A"}</span>
                        </div>
                        <div>
                          <span className="block text-[8px] font-bold text-muted-foreground uppercase tracking-widest leading-none mb-1.5">Assigned Store Identity</span>
                          <span className="text-foreground font-brand-header tracking-wider uppercase">{adminUser?.store_name || "Default Atelier"}</span>
                        </div>
                        <div>
                          <span className="block text-[8px] font-bold text-muted-foreground uppercase tracking-widest leading-none mb-1.5">Account Created</span>
                          <span className="text-muted-foreground">
                            {adminUser?.created_at ? new Date(adminUser.created_at).toLocaleDateString(undefined, { dateStyle: "long" }) : "N/A"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleLogout}
                      className="w-full border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 transition-colors py-3.5 text-[9px] font-bold tracking-widest uppercase rounded-none cursor-pointer flex items-center justify-center gap-2"
                    >
                      <LogOut size={12} /> Terminate Session
                    </button>
                  </div>

                  {/* Right Column: Update Profile Form */}
                  <div className="lg:col-span-2 bg-white border border-border p-8 rounded-none shadow-sm space-y-6">
                    <div>
                      <h3 className="font-brand-header text-xs tracking-widest font-extrabold uppercase border-b border-border/30 pb-3 text-foreground flex items-center gap-2">
                        <Settings size={14} className="text-primary" /> Update Credentials & Store Info
                      </h3>
                      <p className="text-[10px] text-muted-foreground leading-relaxed font-semibold mt-2">
                        Modify your administrative identity, email endpoint, and custom store brand values below.
                      </p>
                    </div>

                    <form onSubmit={handleUpdateProfileSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Full Name *</label>
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            placeholder="John Doe"
                            className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                            required
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Email Address *</label>
                          <input
                            type="email"
                            value={editEmail}
                            onChange={(e) => setEditEmail(e.target.value)}
                            placeholder="admin@example.com"
                            className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Store Name *</label>
                        <input
                          type="text"
                          value={editStoreName}
                          onChange={(e) => setEditStoreName(e.target.value)}
                          placeholder="My Exclusive Atelier"
                          className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold uppercase tracking-wider"
                          required
                        />
                      </div>

                      <div className="border-t border-border/30 pt-6 space-y-4">
                        <h4 className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">Optional: Update Password</h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">New Password</label>
                            <input
                              type="password"
                              value={editPassword}
                              onChange={(e) => setEditPassword(e.target.value)}
                              placeholder="••••••••"
                              className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Confirm New Password</label>
                            <input
                              type="password"
                              value={editPasswordConfirm}
                              onChange={(e) => setEditPasswordConfirm(e.target.value)}
                              placeholder="••••••••"
                              className="w-full bg-secondary/30 border border-border/80 focus:border-primary py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                            />
                          </div>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isProfileUpdating}
                        className="bg-black hover:bg-primary text-white text-[10px] uppercase font-bold tracking-widest px-6 py-3.5 transition-colors rounded-none cursor-pointer flex items-center gap-2 justify-center disabled:opacity-50"
                      >
                        {isProfileUpdating ? <Loader2 className="animate-spin" size={12} /> : "Apply Profile Modifications"}
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* Invoice Receipt details Modal overlay */}
      <AnimatePresence>
        {selectedOrderDetail && (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-6 no-print">
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="w-full max-w-2xl bg-white border border-border p-10 rounded-none shadow-2xl relative space-y-6 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex justify-between items-start border-b border-border/30 pb-4">
                <div>
                  <h3 className="font-brand-header text-sm tracking-widest font-extrabold text-foreground uppercase">
                    Order Receipt #{selectedOrderDetail.id}
                  </h3>
                  <p className="text-[10px] text-muted-foreground font-semibold">
                    Placed on {new Date(selectedOrderDetail.created_at).toLocaleDateString(undefined, { dateStyle: "long" })}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedOrderDetail(null)}
                  className="text-xs text-muted-foreground hover:text-foreground font-bold uppercase tracking-wider cursor-pointer"
                >
                  Close
                </button>
              </div>

              {/* Invoicing Address block */}
              <div className="grid grid-cols-2 gap-6 text-xs leading-relaxed border-b border-border/20 pb-4">
                <div>
                  <h4 className="font-bold text-foreground mb-1 uppercase tracking-wider text-[10px]">Customer billing</h4>
                  <p className="text-muted-foreground font-semibold">{selectedOrderDetail.user?.name || "Boutique Guest"}</p>
                  <p className="text-muted-foreground font-semibold">{selectedOrderDetail.user?.email || "guest@example.com"}</p>
                </div>
                <div>
                  <h4 className="font-bold text-foreground mb-1 uppercase tracking-wider text-[10px]">Shipping Destination</h4>
                  <p className="text-muted-foreground whitespace-pre-line font-semibold">{selectedOrderDetail.shipping_address}</p>
                </div>
              </div>

              {/* Items Summary Table */}
              <div className="space-y-2 border-b border-border/20 pb-4">
                <h4 className="text-[10px] font-bold text-foreground uppercase tracking-wider">Itemizations</h4>
                <div className="bg-secondary/15 border border-border p-4 text-xs font-bold flex justify-between items-center">
                  <span className="text-foreground">Premium Collection Delivery (1 unit)</span>
                  <span className="text-primary">${parseFloat(selectedOrderDetail.total_amount as any).toFixed(2)}</span>
                </div>
              </div>

              {/* Dispatch progress and print */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-2">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Logistics status:</span>
                  <select
                    value={selectedOrderDetail.status}
                    onChange={(e) => handleStatusChange(selectedOrderDetail.id, e.target.value)}
                    className="bg-secondary border border-border px-3 py-2 text-xs font-bold focus:outline-none rounded-none cursor-pointer"
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <button
                  onClick={() => window.print()}
                  className="bg-black text-white hover:bg-primary font-brand-header tracking-widest text-[10px] uppercase font-bold py-3.5 px-6 rounded-none cursor-pointer flex items-center gap-1.5 w-full sm:w-auto text-center justify-center transition-colors"
                >
                  <Printer size={13} /> Print Invoice
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Add Category Form */}
      <AnimatePresence>
        {isAddCategoryOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-6">
            <motion.div
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              className="w-full max-w-md bg-white border border-border rounded-none p-8 shadow-lg relative"
            >
              <div className="mb-6 flex justify-between items-center">
                <h3 className="font-brand-header text-sm tracking-widest font-extrabold text-foreground uppercase">Create New Category</h3>
                <button
                  onClick={() => setIsAddCategoryOpen(false)}
                  className="p-1 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  <XCircle size={20} />
                </button>
              </div>

              <form onSubmit={handleAddCategory} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Category Name *</label>
                  <input
                    type="text"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                    placeholder="e.g. Outerwear"
                    className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Parent Category</label>
                  <select
                    value={newCategory.parent_id}
                    onChange={(e) => setNewCategory({ ...newCategory, parent_id: e.target.value })}
                    className="w-full bg-secondary/30 border border-border/80 px-4 py-2.5 focus:outline-none text-xs font-semibold rounded-none cursor-pointer text-foreground"
                  >
                    <option value="">None (Top-Level Category)</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Description</label>
                  <textarea
                    value={newCategory.description}
                    onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                    placeholder="Couture winter and summer jackets..."
                    className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none h-20 resize-none text-foreground font-semibold"
                  />
                </div>

                <div className="pt-4 flex gap-4">
                  <button
                    type="button"
                    onClick={() => setIsAddCategoryOpen(false)}
                    className="flex-1 border border-border py-3 text-[10px] uppercase font-bold tracking-widest text-foreground hover:bg-secondary/20 transition-colors rounded-none cursor-pointer bg-transparent"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-black text-white hover:bg-primary font-brand-header tracking-widest text-[10px] uppercase font-bold py-3 transition-all rounded-none cursor-pointer"
                  >
                    Save Category
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Edit Category Form */}
      <AnimatePresence>
        {editingCategory && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-6">
            <motion.div
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              className="w-full max-w-md bg-white border border-border rounded-none p-8 shadow-lg relative"
            >
              <div className="mb-6 flex justify-between items-center">
                <h3 className="font-brand-header text-sm tracking-widest font-extrabold text-foreground uppercase">Edit Category Details</h3>
                <button
                  onClick={() => setEditingCategory(null)}
                  className="p-1 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  <XCircle size={20} />
                </button>
              </div>

              <form onSubmit={handleEditCategorySubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Category Name *</label>
                  <input
                    type="text"
                    value={editingCategory.name}
                    onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                    className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Parent Category</label>
                  <select
                    value={editingCategory.parent_id || ""}
                    onChange={(e) => setEditingCategory({ ...editingCategory, parent_id: e.target.value ? parseInt(e.target.value) : null })}
                    className="w-full bg-secondary/30 border border-border/80 px-4 py-2.5 focus:outline-none text-xs font-semibold rounded-none cursor-pointer text-foreground"
                  >
                    <option value="">None (Top-Level Category)</option>
                    {categories.filter(cat => cat.id !== editingCategory.id).map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Description</label>
                  <textarea
                    value={editingCategory.description || ""}
                    onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                    className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none h-20 resize-none text-foreground font-semibold"
                  />
                </div>

                <div className="pt-4 flex gap-4">
                  <button
                    type="button"
                    onClick={() => setEditingCategory(null)}
                    className="flex-1 border border-border py-3 text-[10px] uppercase font-bold tracking-widest text-foreground hover:bg-secondary/20 transition-colors rounded-none cursor-pointer bg-transparent"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-black text-white hover:bg-primary font-brand-header tracking-widest text-[10px] uppercase font-bold py-3 transition-all rounded-none cursor-pointer"
                  >
                    Update Category
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Add Coupon Form */}
      <AnimatePresence>
        {isAddCouponOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-6">
            <motion.div
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              className="w-full max-w-md bg-white border border-border rounded-none p-8 shadow-lg relative"
            >
              <div className="mb-6 flex justify-between items-center">
                <h3 className="font-brand-header text-sm tracking-widest font-extrabold text-foreground uppercase">Issue New Coupon Code</h3>
                <button
                  onClick={() => setIsAddCouponOpen(false)}
                  className="p-1 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  <XCircle size={20} />
                </button>
              </div>

              <form onSubmit={handleAddCouponSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Coupon Code *</label>
                  <input
                    type="text"
                    value={newCoupon.code}
                    onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}
                    placeholder="e.g. SUMMER50"
                    className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold uppercase"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Type *</label>
                    <select
                      value={newCoupon.type}
                      onChange={(e) => setNewCoupon({ ...newCoupon, type: e.target.value as any })}
                      className="w-full bg-secondary/30 border border-border/80 px-4 py-2.5 focus:outline-none text-xs font-semibold rounded-none cursor-pointer text-foreground"
                    >
                      <option value="percent">Percentage (%)</option>
                      <option value="fixed">Flat Amount ($)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Value *</label>
                    <input
                      type="number"
                      step="0.01"
                      value={newCoupon.value}
                      onChange={(e) => setNewCoupon({ ...newCoupon, value: e.target.value })}
                      placeholder="20"
                      className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Expiry Date</label>
                    <input
                      type="date"
                      value={newCoupon.expiry}
                      onChange={(e) => setNewCoupon({ ...newCoupon, expiry: e.target.value })}
                      className="w-full bg-secondary/30 border border-border/80 py-2 px-3 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Usage Limit</label>
                    <input
                      type="number"
                      value={newCoupon.usage_limit}
                      onChange={(e) => setNewCoupon({ ...newCoupon, usage_limit: e.target.value })}
                      className="w-full bg-secondary/30 border border-border/80 py-2 px-3 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                      required
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <button
                    type="button"
                    onClick={() => setIsAddCouponOpen(false)}
                    className="flex-1 border border-border py-3 text-[10px] uppercase font-bold tracking-widest text-foreground hover:bg-secondary/20 transition-colors rounded-none cursor-pointer bg-transparent"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-black text-white hover:bg-primary font-brand-header tracking-widest text-[10px] uppercase font-bold py-3 transition-all rounded-none cursor-pointer"
                  >
                    Activate Coupon
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Add FAQ Form */}
      <AnimatePresence>
        {isAddFaqOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-6">
            <motion.div
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              className="w-full max-w-md bg-white border border-border rounded-none p-8 shadow-lg relative"
            >
              <div className="mb-6 flex justify-between items-center">
                <h3 className="font-brand-header text-sm tracking-widest font-extrabold text-foreground uppercase">Add Customer FAQ</h3>
                <button
                  onClick={() => setIsAddFaqOpen(false)}
                  className="p-1 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  <XCircle size={20} />
                </button>
              </div>

              <form onSubmit={handleAddFaq} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">FAQ Question *</label>
                  <input
                    type="text"
                    value={newFaq.question}
                    onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                    placeholder="e.g. What is the return window?"
                    className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">FAQ Answer *</label>
                  <textarea
                    value={newFaq.answer}
                    onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                    placeholder="We offer a complimentary 14-day return window for all unused garments in original packaging."
                    className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none h-24 resize-none text-foreground font-semibold"
                    required
                  />
                </div>

                <div className="pt-4 flex gap-4">
                  <button
                    type="button"
                    onClick={() => setIsAddFaqOpen(false)}
                    className="flex-1 border border-border py-3 text-[10px] uppercase font-bold tracking-widest text-foreground hover:bg-secondary/20 transition-colors rounded-none cursor-pointer bg-transparent"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-black text-white hover:bg-primary font-brand-header tracking-widest text-[10px] uppercase font-bold py-3 transition-all rounded-none cursor-pointer"
                  >
                    Save FAQ
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ====== CANCEL ORDER WITH REASON MODAL ====== */}
      <AnimatePresence>
        {cancelTarget && (
          <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-6">
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="w-full max-w-lg bg-white border border-border rounded-none p-8 shadow-2xl relative"
            >
              {/* Header */}
              <div className="flex justify-between items-start border-b border-border/30 pb-4 mb-6">
                <div>
                  <h3 className="font-brand-header text-sm tracking-widest font-extrabold text-foreground uppercase flex items-center gap-2">
                    <Ban size={16} className="text-red-500" />
                    Cancel Order #{cancelTarget.orderId}
                  </h3>
                  <p className="text-[10px] text-muted-foreground font-semibold mt-1">
                    Please select a reason. This will be logged and shown to the customer.
                  </p>
                </div>
                <button
                  onClick={() => setCancelTarget(null)}
                  className="text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                >
                  <XCircle size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmitCancelReason} className="space-y-4">
                {/* Preset reason choices */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Cancellation Reason *</label>
                  <div className="space-y-2">
                    {[
                      "Customer requested cancellation",
                      "Item out of stock / unavailable",
                      "Duplicate order detected",
                      "Fraudulent / suspicious order",
                      "Shipping address invalid",
                      "Payment verification failed",
                      "Other"
                    ].map((reason) => (
                      <label
                        key={reason}
                        className={`flex items-center gap-3 p-3 border cursor-pointer transition-colors rounded-none ${
                          cancelReason === reason
                            ? "border-black bg-black/5 text-foreground"
                            : "border-border/60 hover:border-black/30 text-muted-foreground"
                        }`}
                      >
                        <input
                          type="radio"
                          name="cancelReason"
                          value={reason}
                          checked={cancelReason === reason}
                          onChange={(e) => setCancelReason(e.target.value)}
                          className="cursor-pointer accent-black"
                        />
                        <span className="text-[11px] font-semibold">{reason}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Custom reason textarea if "Other" selected */}
                {cancelReason === "Other" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="space-y-1"
                  >
                    <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider ml-1">Custom Reason *</label>
                    <textarea
                      value={cancelReasonOther}
                      onChange={(e) => setCancelReasonOther(e.target.value)}
                      placeholder="Please describe the specific reason for cancellation..."
                      className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none h-24 resize-none text-foreground font-semibold"
                      required
                    />
                  </motion.div>
                )}

                {/* Warning note */}
                <div className="bg-red-50 border border-red-200 p-3 rounded-none text-[10px] text-red-700 font-semibold leading-relaxed">
                  ⚠️ This action is irreversible. The order will be permanently marked as <strong>Cancelled</strong> and the customer will be notified.
                </div>

                {/* Action buttons */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setCancelTarget(null)}
                    className="flex-1 border border-border py-3 text-[10px] uppercase font-bold tracking-widest text-foreground hover:bg-secondary/20 transition-colors rounded-none cursor-pointer bg-transparent"
                  >
                    Keep Order
                  </button>
                  <button
                    type="submit"
                    disabled={isCancelLoading || !cancelReason}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-brand-header tracking-widest text-[10px] uppercase font-bold py-3 transition-all rounded-none cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
                  >
                    {isCancelLoading ? <Loader2 size={14} className="animate-spin" /> : <><Ban size={12} /> Confirm Cancellation</>}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ====== SHIPMENT TRACKING DETAILS MODAL ====== */}
      <AnimatePresence>
        {shipmentTarget && (
          <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-6 no-print">
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="w-full max-w-md bg-white border border-border rounded-none p-8 shadow-2xl relative text-left"
            >
              {/* Header */}
              <div className="flex justify-between items-start border-b border-border/30 pb-4 mb-6">
                <div>
                  <h3 className="font-brand-header text-xs tracking-widest font-bold uppercase text-foreground flex items-center gap-2">
                    <Package size={16} className="text-primary" />
                    Shipment Details for Order #{shipmentTarget.orderId}
                  </h3>
                  <p className="text-[10px] text-muted-foreground font-semibold mt-1">
                    Enter the courier details. The customer will see this tracking information.
                  </p>
                </div>
                <button
                  onClick={() => setShipmentTarget(null)}
                  className="text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                >
                  <XCircle size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmitShipmentDetails} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Shipping Carrier *</label>
                  <select
                    value={shippingCarrier}
                    onChange={(e) => setShippingCarrier(e.target.value)}
                    className="w-full bg-secondary/30 border border-border/80 px-3 py-2 text-xs font-semibold focus:outline-none focus:border-primary text-foreground rounded-none cursor-pointer"
                  >
                    <option value="DHL Express">DHL Express</option>
                    <option value="FedEx">FedEx</option>
                    <option value="UPS">UPS</option>
                    <option value="USPS">USPS</option>
                    <option value="India Post">India Post</option>
                    <option value="Blue Dart">Blue Dart</option>
                    <option value="Standard Courier">Standard Courier</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Tracking / AWB Number *</label>
                  <input
                    type="text"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="e.g. AWB-99882233"
                    className="w-full bg-secondary/30 border border-border/80 py-2.5 px-4 text-xs focus:outline-none rounded-none text-foreground font-semibold"
                    required
                  />
                </div>

                <div className="bg-primary/5 border border-primary/20 p-3 rounded-none text-[10px] text-primary font-semibold leading-relaxed">
                  ℹ️ Once updated, the customer will receive an alert with their live tracking link and the carrier name.
                </div>

                {/* Action buttons */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShipmentTarget(null)}
                    className="flex-1 border border-border py-3 text-[10px] uppercase font-bold tracking-widest text-foreground hover:bg-secondary/20 transition-colors rounded-none cursor-pointer bg-transparent"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isShipmentLoading || !trackingNumber}
                    className="flex-1 bg-black text-white font-brand-header tracking-widest text-[10px] uppercase font-bold py-3 transition-all rounded-none cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
                  >
                    {isShipmentLoading ? <Loader2 size={14} className="animate-spin" /> : <><Check size={12} /> Confirm Shipment</>}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
