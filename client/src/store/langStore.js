import { create } from "zustand";
import { persist } from "zustand/middleware";
const T = {
  en:{ products:"Products",orders:"My Orders",invoices:"Invoices",account:"Account",addToCart:"Add to Cart",inStock:"In Stock",outOfStock:"Out of Stock",yourRate:"Your Rate",lowStock:"Limited Stock",search:"Search products...",cart:"Cart",sendOrder:"Send Order Request",total:"Total",notes:"Add notes...",allCategories:"All",logout:"Logout",refresh:"Refresh",noProducts:"No products found",noOrders:"No orders yet",orderSent:"Order sent!",emptyCart:"Cart is empty",addedToCart:"added to cart!",myOrders:"My Orders",orderPlaced:"orders placed",pending:"Pending Review",confirmed:"Confirmed",rejected:"Rejected",invoiced:"Invoiced",clearCart:"Clear Cart",placing:"Placing...",close:"Close",exclusive:"Your exclusive prices are applied.",tapProduct:"Tap any product to view details" },
  hi:{ products:"उत्पाद",orders:"मेरे ऑर्डर",invoices:"बिल",account:"खाता",addToCart:"कार्ट में जोड़ें",inStock:"स्टॉक में",outOfStock:"स्टॉक खत्म",yourRate:"आपका रेट",lowStock:"कम स्टॉक",search:"उत्पाद खोजें...",cart:"कार्ट",sendOrder:"ऑर्डर भेजें",total:"कुल",notes:"नोट्स जोड़ें...",allCategories:"सभी",logout:"लॉगआउट",refresh:"ताज़ा करें",noProducts:"कोई उत्पाद नहीं",noOrders:"कोई ऑर्डर नहीं",orderSent:"ऑर्डर भेज दिया!",emptyCart:"कार्ट खाली है",addedToCart:"जोड़ा!",myOrders:"मेरे ऑर्डर",orderPlaced:"ऑर्डर किए",pending:"समीक्षा में",confirmed:"पुष्टि हुई",rejected:"अस्वीकृत",invoiced:"बिल बना",clearCart:"कार्ट साफ करें",placing:"हो रहा है...",close:"बंद करें",exclusive:"आपके विशेष मूल्य लागू हैं।",tapProduct:"विवरण के लिए क्लिक करें" },
  mr:{ products:"उत्पादने",orders:"माझे ऑर्डर",invoices:"बिले",account:"खाते",addToCart:"कार्टमध्ये जोडा",inStock:"स्टॉकमध्ये",outOfStock:"स्टॉक नाही",yourRate:"तुमचा दर",lowStock:"कमी स्टॉक",search:"उत्पाद शोधा...",cart:"कार्ट",sendOrder:"ऑर्डर पाठवा",total:"एकूण",notes:"नोट्स जोडा...",allCategories:"सर्व",logout:"लॉगआउट",refresh:"रिफ्रेश",noProducts:"उत्पादने नाहीत",noOrders:"ऑर्डर नाही",orderSent:"ऑर्डर पाठवला!",emptyCart:"कार्ट रिकामी",addedToCart:"जोडले!",myOrders:"माझे ऑर्डर",orderPlaced:"ऑर्डर केले",pending:"समीक्षेत",confirmed:"पुष्टी झाली",rejected:"नाकारले",invoiced:"बिल तयार",clearCart:"कार्ट साफ करा",placing:"होत आहे...",close:"बंद करा",exclusive:"तुमचे विशेष दर लागू आहेत।",tapProduct:"तपशीलासाठी टॅप करा" }
};
const useLangStore = create(persist(
  (set,get) => ({
    lang:"en",
    setLang:(lang)=>set({lang}),
    t:(key)=>T[get().lang]?.[key]||T.en[key]||key,
  }),
  { name:"mahalaxmi-lang" }
));
export default useLangStore;