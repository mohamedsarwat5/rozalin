import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { Share2, ShoppingBag, ChevronLeft, ChevronRight } from "lucide-react";
import React, { useState, useContext, useRef } from "react";
import { useParams } from "react-router-dom";
import Loading from "../Loading/Loading";
import { toast } from "sonner";
import { Store } from "../../context/StoreProvider";
import { Helmet } from "react-helmet-async"; // مستوردة بالفعل وممتازة
import SliderImport from "react-slick";

const Slider = SliderImport.default || SliderImport;
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
const NextArrow = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="custom-arrow custom-next"
    aria-label="Next image"
  >
    <ChevronRight size={24} />
  </button>
);

const PrevArrow = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="custom-arrow custom-prev"
    aria-label="Previous image"
  >
    <ChevronLeft size={24} />
  </button>
);
export default function ProductDetails() {
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  // const [isImageLoading, setIsImageLoading] = useState(true);
  // const [prevImage, setPrevImage] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedLength, setSelectedLength] = useState("");
  const [quantity, setQuantity] = useState(1);
  const { id } = useParams();
  const queryClient = useQueryClient();
  const { setOpennCart } = useContext(Store);
  const sliderRef = useRef(null);

  // الحصول على الـ cartId أو إنشائه إذا لم يكن موجوداً
  let cartId = localStorage.getItem("cartId");
  if (!cartId) {
    cartId = "cart_" + Math.random().toString(36).substr(2, 9);
    localStorage.setItem("cartId", cartId);
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const baseUrl = import.meta.env.VITE_BASE_URL;

  // 1. جلب تفاصيل المنتج
  const getProductDetails = async () => {
    const { data } = await axios.get(`${baseUrl}products/${id}`);
    return data;
  };

  const { data, isLoading } = useQuery({
    queryKey: ["details", id],
    queryFn: getProductDetails,
  });

  // 2. دالة إضافة المنتج إلى العربة
  const addToCartMutation = useMutation({
    mutationFn: async (cartData) => {
      const response = await axios.post(`${baseUrl}cart`, cartData);
      return response.data;
    },
    onSuccess: () => {
      setOpennCart(true);
      setQuantity(1); // إعادة العداد إلى 1 بعد الإضافة الناجحة
      queryClient.invalidateQueries(["cart", cartId]);
    },
    onError: (error) => {
      console.error("Error adding to cart:", error);
      toast.error("Failed to add product.");
    },
  });

  // دالة Mutation لتحديث الكمية
  const updateQuantityMutation = useMutation({
    mutationFn: async ({ itemId, newQuantity }) => {
      const response = await axios.put(`${baseUrl}cart/${cartId}/${itemId}`, {
        quantity: newQuantity,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["cart", cartId]);
    },
    onError: (error) => {
      console.error("Error updating quantity:", error);
      toast.error("فشل تحديث الكمية");
    },
  });

  // 3. معالج الضغط على زر الإضافة
  // const handleAddToCart = () => {
  //   if (data?.category !== "Blouses" && !selectedSize) {
  //     toast.error("Please choose size first");
  //     return;
  //   }
  //   if (data?.category !== "Blouses" && !selectedLength) {
  //     toast.error("Please choose length first");
  //     return;
  //   }

  //   const productPayload = {
  //     cartId: cartId,
  //     productId: data?._id || id,
  //     color: data?.colors?.[selectedColorIndex]?.color,
  //     image: data?.colors?.[selectedColorIndex]?.images[0],
  //     price: data?.price,
  //     quantity: quantity,
  //     size: selectedSize || null,
  //     length: selectedLength || null,
  //   };

  //   addToCartMutation.mutate(productPayload);
  // };

  // const handleAddToCart = () => {
  //   // البلوزة تحتاج Weight فقط، ولا تحتاج Length
  //   if (!isBlouse && !selectedSize) {
  //     toast.error("Please choose size first");
  //     return;
  //   }

  //   if (!isBlouse && !selectedLength) {
  //     toast.error("Please choose length first");
  //     return;
  //   }

  //   const productPayload = {
  //     cartId: cartId,
  //     productId: data?._id || id,
  //     color: data?.colors?.[selectedColorIndex]?.color,
  //     image: data?.colors?.[selectedColorIndex]?.images[0],
  //     price: data?.price,
  //     quantity: quantity,
  //     size: selectedSize || null,
  //     length: isBlouse ? null : selectedLength || null,
  //   };

  //   addToCartMutation.mutate(productPayload);
  // };\\\

  // const handleAddToCart = () => {
  //   if (!isBlouse && !selectedSize) {
  //     toast.error("Please choose size first");
  //     return;
  //   }

  //   if (!isBlouse && !selectedLength) {
  //     toast.error("Please choose length first");
  //     return;
  //   }

  //   const productPayload = {
  //     cartId,
  //     productId: data?._id || id,
  //     color: data?.colors?.[selectedColorIndex]?.color,
  //     image: data?.colors?.[selectedColorIndex]?.images[0],
  //     price: data?.price,
  //     quantity,
  //     size: selectedSize || null,
  //     length: isBlouse ? null : selectedLength || null,
  //   };

  //   addToCartMutation.mutate(productPayload);
  // };

  const handleAddToCart = () => {
    // كل المنتجات بما فيها البلوزات لازم تختار مقاس
    if (!selectedSize) {
      toast.error("Please choose size first");
      return;
    }

    // الأطوال مطلوبة لكل المنتجات ما عدا البلوزات
    if (!isBlouse && !selectedLength) {
      toast.error("Please choose length first");
      return;
    }

    const productPayload = {
      cartId,
      productId: data?._id || id,
      color: data?.colors?.[selectedColorIndex]?.color,
      // image: data?.colors?.[selectedColorIndex]?.images[0],
      // image: data?.colors?.[selectedColorIndex]?.images?.[0],
      image: currentColorImages[0],
      price: data?.price,
      quantity,
      size: selectedSize,
      length: isBlouse ? null : selectedLength,
    };

    addToCartMutation.mutate(productPayload);
  };

  if (isLoading) {
    return <Loading />;
  }
  // const currentColorImages = data?.colors?.[selectedColorIndex]?.images || [];
  // const currentColor = data?.colors?.[selectedColorIndex];

  // const currentColorImages = currentColor?.images?.length
  //   ? currentColor.images
  //   : currentColor?.image
  //     ? [currentColor.image]
  //     : [];

  // صور اللون المختار للكارت
  const currentColor = data?.colors?.[selectedColorIndex];

  const currentColorImages = currentColor?.images?.length
    ? currentColor.images
    : currentColor?.image
      ? [currentColor.image]
      : [];

  // تجميع صور كل الألوان للـ Carousel
  const allProductImages = (data?.colors || []).flatMap((color) => {
    const images = color.images?.length
      ? color.images
      : color.image
        ? [color.image]
        : [];

    return images.filter(Boolean).map((image) => ({
      image,
      color: color.color,
    }));
  });

  // تحديد ما إذا كان اللون الحالي المختار متوفر في المخزن
  const isCurrentColorInStock = data?.colors?.[selectedColorIndex]?.inStock;

  // استخراج تفاصيل المنتج للـ Meta Tags لتسهيل القراءة والكتابة
  const productTitle = data?.name ? `${data.name} | Rozalin` : "Rozalin Store";
  const productDesc =
    data?.description ||
    "تسوقي أحدث الفساتين والملابس النسائية الأنيقة من متجر روزالين.";
  // const productImage = data?.colors?.[selectedColorIndex]?.images[0] || "";
  // const productImage = currentColorImages[0] || "";
  const productImage = allProductImages[0]?.image || "";
  const productUrl = `https://rozalin-store.com/product/${id}`;

  const handleShare = async () => {
    // نجيب رابط الصفحة الحالية ديناميكياً من المتصفح
    const currentUrl = window.location.href;

    // بيانات المشاركة
    const shareData = {
      title: data?.name ? `${data.name} | Rozalin` : "Rozalin Store",
      text: `Watch this from Rozalin Store: ${data?.name}`,
      url: currentUrl,
    };

    // التأكد من أن المتصفح يدعم الـ Web Share API
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log("Error sharing:", err);
      }
    } else {
      // خطة بديلة: إذا كان المتصفح لا يدعم المشاركة (مثل بعض متصفحات الكمبيوتر)
      try {
        await navigator.clipboard.writeText(currentUrl);
        toast.success("تم نسخ رابط الفستان بنجاح!");
      } catch (err) {
        toast.error("فشل نسخ الرابط، يرجى نسخه يدوياً.");
      }
    }
  };

  const categories = Array.isArray(data?.category)
    ? data.category
    : data?.category
      ? [data.category]
      : [];

  const isBlouse = categories.some(
    (category) => category?.toLowerCase() === "blouses",
  );

  // const sliderSettings = {
  //   dots: currentColorImages.length > 1,
  //   arrows: currentColorImages.length > 1,
  //   dots: true,
  //   arrows: true,
  //   infinite: true,
  //   speed: 300,
  //   slidesToShow: 1,
  //   slidesToScroll: 1,
  //   adaptiveHeight: false,
  //   autoplay:ture,
  // };

  // const sliderSettings = {
  //   dots: currentColorImages.length > 1,
  //   arrows: currentColorImages.length > 1,
  //   infinite: currentColorImages.length > 1,
  //   speed: 300,
  //   slidesToShow: 1,
  //   slidesToScroll: 1,
  //   adaptiveHeight: false,
  //   nextArrow: <NextArrow />,
  //   prevArrow: <PrevArrow />,
  // };

  const sliderSettings = {
    arrows: allProductImages.length > 1,
    infinite: allProductImages.length > 1,
    speed: 300,
    slidesToShow: 1,
    slidesToScroll: 1,
    adaptiveHeight: false,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
  };

  return (
    <div className="padding ">
      {/* 🚀 إضافة الـ Helmet هنا ديناميكياً بناءً على بيانات المنتج */}
      {/* 🚀 إضافة الـ Helmet هنا ديناميكياً بناءً على بيانات المنتج */}
      {productTitle && (
        <Helmet>
          <title>{productTitle}</title>
          <meta name="description" content={productDesc} />

          {/* Open Graph */}
          <meta property="og:type" content="product" />
          <meta property="og:title" content={productTitle} />
          <meta property="og:description" content={productDesc} />
          <meta property="og:image" content={productImage} />
          <meta property="og:url" content={productUrl} />

          {/* Twitter Card */}
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content={productTitle} />
          <meta name="twitter:description" content={productDesc} />
          <meta name="twitter:image" content={productImage} />

          {/* JSON-LD Schema */}
          <script type="application/ld+json">
            {JSON.stringify({
              "@context": "https://schema.org/",
              "@type": "Product",
              name: data?.name || "Rozalin Store",
              image: productImage,
              description: productDesc,
              offers: {
                "@type": "Offer",
                url: productUrl,
                priceCurrency: "EGP",
                price: data?.price || 0, // تم تعديلها لتقرأ من data مباشرة بدلاً من متغير غير معرف
                itemCondition: "https://schema.org/NewCondition",
                availability:
                  data?.inStock && isCurrentColorInStock
                    ? "https://schema.org/InStock"
                    : "https://schema.org/OutOfStock", // تم تعديلها لتقرأ المتغيرات الحقيقية في الصفحة
              },
            })}
          </script>
        </Helmet>
      )}

      <div className="grid md:grid-cols-2 grid-cols-1 gap-y-6 pb-12 overflow-hidden">
        {/* <div className="w-full md:w-8/12 overflow-hidden mx-auto relative aspect-2/3 bg-gray-100 rounded-md">
          {!isCurrentColorInStock && (
            <span className="absolute bg-red-500 z-50 top-7 -right-8 px-2 py-0.5 w-36 text-center rotate-45 text-white text-sm">
              Sold out
            </span>
          )}

          {isImageLoading && prevImage && (
            <img
              src={prevImage}
              alt="previous color"
              className="absolute inset-0 object-cover w-full h-full"
            />
          )}

          {isImageLoading && (
            <div className="absolute inset-0 w-full h-full bg-white/40  z-10 flex items-center justify-center animate-pulse">
              <div className="w-8 h-8 border-4 border-neutral-300 border-t-burgundy rounded-full animate-spin"></div>
            </div>
          )}

          <img
            src={data?.colors?.[selectedColorIndex]?.images[0]}
            alt={data?.name}
            onLoad={() => {
              setIsImageLoading(false);
              setPrevImage("");
            }}
            className={`object-cover w-full h-full relative z-0 transition-opacity duration-500 ${
              isImageLoading ? "opacity-0" : "opacity-100"
            }`}
          />
        </div> */}

        {/* <div className="w-full md:w-8/12  mx-auto relative aspect-2/3 bg-gray-100 rounded-md">
          {isImageLoading && prevImage && (
            <img
              src={prevImage}
              alt="previous color"
              className="absolute inset-0 object-cover w-full h-full z-10"
            />
          )}

          {isImageLoading && (
            <div className="absolute inset-0 w-full h-full bg-white/40 z-20 flex items-center justify-center animate-pulse">
              <div className="w-8 h-8 border-4 border-neutral-300 border-t-burgundy rounded-full animate-spin"></div>
            </div>
          )}

          <Slider
            className="product-details-slider"
            key={selectedColorIndex}
            {...sliderSettings}
          >
            {currentColorImages.map((image, index) => (
              <div className="relative overflow-hidden" key={`${selectedColorIndex}-${index}`}>
                {!isCurrentColorInStock && (
                  <span className="absolute bg-red-500 z-50 top-7 -right-8 px-2 py-0.5 w-36 text-center rotate-45 text-white text-sm">
                    Sold out
                  </span>
                )}
                <img
                  src={image}
                  alt={`${data?.name} - ${index + 1}`}
                  onLoad={() => {
                    setIsImageLoading(false);
                    setPrevImage("");
                  }}
                  onError={() => {
                    setIsImageLoading(false);
                    setPrevImage("");
                  }}
                  className={`w-full aspect-2/3 object-cover transition-opacity duration-500 ${
                    isImageLoading ? "opacity-0" : "opacity-100"
                  }`}
                />
              </div>
            ))}
          </Slider>
        </div> */}

        <div className="w-full md:w-8/12 mx-auto relative aspect-2/3 bg-gray-100 rounded-md">
          {!data?.inStock && (
            <span className="absolute bg-red-500 z-50 top-7 -right-8 px-2 py-0.5 w-36 text-center rotate-45 text-white text-sm">
              Sold out
            </span>
          )}

          {/* <Slider
    className="product-details-slider"
    {...sliderSettings}
  >
    {allProductImages.map(({ image, color }, index) => (
      <div
        className="relative overflow-hidden"
        key={`${color}-${index}`}
      >
        <img
          src={image}
          alt={`${data?.name} - ${color} - ${index + 1}`}
          className="w-full aspect-2/3 object-cover"
        />
      </div>
    ))}
  </Slider> */}

          <Slider
            ref={sliderRef}
            className="product-details-slider"
            {...sliderSettings}
          >
            {allProductImages.map(({ image, color }, index) => (
              <div
                className="relative overflow-hidden"
                key={`${color}-${index}`}
              >
                <img
                  src={image}
                  alt={`${data?.name} - ${color} - ${index + 1}`}
                  className="w-full aspect-2/3 object-cover"
                />
              </div>
            ))}
          </Slider>
        </div>

        {/* data */}
        <div>
          <div className="flex justify-between items-center">
            <div className="flex flex-col justify-between ">
              <h2 className="text-burgundy font-bold md:text-2xl text-xl mb-3 capitalize">
                {data?.name}
              </h2>

              <div className="flex items-center">
                {Array.from({ length: 5 }).map((_, i) => (
                  <i key={i} className="fa-solid fa-star text-[#ECB018]"></i>
                ))}
                <span className="ml-2 text-sm"> (4.9)</span>
              </div>
            </div>
            <div>
              <button
                onClick={handleShare}
                className=" flex cursor-pointer items-center justify-center space-x-2 border border-burgundy text-burgundy py-2 px-6 rounded-md hover:bg-burgundy hover:text-white transition-colors w-fit md:w-auto"
              >
                {/* أيقونة المشاركة */}
                <Share2 size={16} strokeWidth={2} />
                <span className="font-medium text-sm">Share</span>
              </button>
            </div>
          </div>

          <p className="my-5">{data?.description}</p>

          {/* price */}
          <div className="flex items-center space-x-4 mb-5">
            <div className="flex items-center space-x-3 text-lg">
              <h5
                className={`font-medium ${data?.onSale ? "line-through text-slate-500 " : "text-burgundy"}`}
              >
                {data?.price} LE
              </h5>
              {data?.onSale ? (
                <h5 className="font-medium text-burgundy">
                  {data?.salePrice} LE
                </h5>
              ) : (
                ""
              )}
            </div>
          </div>

          {/* colors */}
          <h5 className="mb-3">Colors:</h5>
          <div className="flex items-center flex-wrap gap-3">
            {data?.colors.map((c, index) => (
              <h4
                key={index}
                // onClick={() => {
                //   if (selectedColorIndex === index) return;

                //   const currentImg =
                //     data?.colors?.[selectedColorIndex]?.images[0];
                //   setPrevImage(currentImg);

                //   setSelectedColorIndex(index);
                //   setIsImageLoading(true);
                //   scrollToTop();
                // }}
                // onClick={() => {
                //   if (selectedColorIndex === index) return;

                //   const currentImg =
                //     data?.colors?.[selectedColorIndex]?.images?.[0];

                //   setPrevImage(currentImg || "");
                //   setSelectedColorIndex(index);
                //   setIsImageLoading(true);
                //   // scrollToTop();
                // }}
                // onClick={() => setSelectedColorIndex(index)}
                onClick={() => {
                  // اختيار اللون للكارت
                  setSelectedColorIndex(index);
                  scrollToTop()

                  // نجيب مكان أول صورة للون ده في السلايدر
                  const imageIndex = allProductImages.findIndex(
                    (item) => item.color === c.color,
                  );

                  // نروح للصورة من غير ما نغيّر باقي الصور
                  if (imageIndex !== -1) {
                    sliderRef.current?.slickGoTo(imageIndex);
                  }
                }}
                className={`capitalize py-1 px-4 text-sm rounded-md font-normal border cursor-pointer transition-all ${
                  selectedColorIndex === index
                    ? "bg-burgundy text-white border-burgundy"
                    : "text-burgundy border-burgundy bg-transparent"
                } ${!c.inStock ? "opacity-50" : ""}`} // تم إضافة عتامة خفيفة للون غير المتوفر لتوضيح حالته
              >
                {c.color} {!c.inStock && "(Out of stock)"}
              </h4>
            ))}
          </div>

          <div className="mt-5">
            <h4 className="mb-3">{isBlouse ? "Weight:" : "Sizes:"}</h4>

            {isBlouse ? (
              <div className="flex flex-wrap gap-2">
                {data?.availableWeights?.map((weight, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setSelectedSize(weight)}
                    className={`border px-3 py-2 rounded ${
                      selectedSize === weight
                        ? "bg-burgundy text-white border-burgundy"
                        : "text-burgundy border-burgundy bg-transparent"
                    }`}
                  >
                    {weight}
                  </button>
                ))}
              </div>
            ) : data?.category?.includes?.("Sets") ||
              data?.category?.includes?.("sets") ? (
              <>
                <h4 className="mb-3">Blouse size:</h4>

                <button
                  type="button"
                  className="border px-3 py-2 rounded bg-burgundy text-white"
                >
                  One size
                </button>

                <h4 className="mt-3 mb-3">Skirt size:</h4>

                <div className="flex flex-wrap gap-2">
                  {data?.availableWeights?.map((size, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`border px-3 py-2 rounded ${
                        selectedSize === size
                          ? "bg-burgundy text-white border-burgundy"
                          : "text-burgundy border-burgundy bg-transparent"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex flex-wrap gap-2">
                {data?.availableWeights?.map((size, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`border px-3 py-2 rounded ${
                      selectedSize === size
                        ? "bg-burgundy text-white border-burgundy"
                        : "text-burgundy border-burgundy bg-transparent"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            )}
          </div>

          {!isBlouse && (
            <div className="mt-5">
              {/* <h4 className="mb-3">
                {" "}
                {data?.category === "Abaya" ? "length" : "Skirt Length:"}{" "}
              </h4> */}
              <h4 className="mb-3">
                {categories.some((category) =>
                  ["abaya", "dresses"].includes(category?.toLowerCase()),
                )
                  ? "Length"
                  : "Skirt Length"}
              </h4>
              <div className="flex flex-wrap gap-3">
                {data?.availableLengths?.map((length, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedLength(length)}
                    className={` py-1 px-4 rounded-md border transition-all cursor-pointer ${
                      selectedLength === length
                        ? "bg-burgundy text-white border-burgundy"
                        : "text-burgundy border-burgundy bg-transparent"
                    }`}
                  >
                    {length} cm
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* الحاوية الخاصة بالكمية */}
          <form className="mt-4">
            <label className="block mb-3 text-sm font-medium text-heading">
              Choose quantity:
            </label>
            <div className="relative flex items-center">
              <button
                onClick={() => setQuantity((prev) => (prev > 1 ? prev - 1 : 1))}
                type="button"
                className="flex items-center justify-center text-body bg-neutral-secondary-medium box-border border border-default-medium hover:bg-neutral-tertiary-medium hover:text-heading rounded-full text-sm focus:outline-none h-6 w-6"
              >
                <svg
                  className="w-3 h-3 text-heading"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 12h14"
                  />
                </svg>
              </button>

              <input
                type="text"
                id="counter-input"
                className="shrink-0 text-heading border-0 bg-transparent text-sm font-normal focus:outline-none focus:ring-0 max-w-10 text-center"
                value={quantity}
                readOnly
                required
              />

              <button
                onClick={() => setQuantity((prev) => prev + 1)}
                type="button"
                className="flex items-center justify-center text-body bg-neutral-secondary-medium box-border border border-default-medium hover:bg-neutral-tertiary-medium hover:text-heading rounded-full text-sm focus:outline-none h-6 w-6"
              >
                <svg
                  className="w-3 h-3 text-heading"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 12h14m-7 7V5"
                  />
                </svg>
              </button>
            </div>
          </form>

          {/* زر add to bag - تم إصلاح الشرط هنا بنجاح */}
          {data?.inStock && data?.colors?.[selectedColorIndex]?.inStock ? (
            <button
              onClick={handleAddToCart}
              disabled={addToCartMutation.isPending}
              className={`btn mt-8 flex items-center justify-center space-x-2 w-full md:w-auto ${
                addToCartMutation.isPending
                  ? "opacity-50 cursor-not-allowed"
                  : ""
              }`}
            >
              <svg
                className="Icon Icon--cart w-5 h-5 text-white hover:text-black bag transition-colors"
                role="presentation"
                viewBox="0 0 17 20"
              >
                <path
                  d="M0 20V4.995l1 .006v.015l4-.002V4c0-2.484 1.274-4 3.5-4C10.518 0 12 1.48 12 4v1.012l5-.003v.985H1V19h15V6.005h1V20H0zM11 4.49C11 2.267 10.507 1 8.5 1 6.5 1 6 2.27 6 4.49V5l5-.002V4.49z"
                  fill="#fff"
                ></path>
              </svg>
              <h6 className="capitalize font-medium">
                {addToCartMutation.isPending ? "Adding..." : "add to bag"}
              </h6>
            </button>
          ) : (
            <button
              className="btnDisabled mt-8 w-full md:w-auto"
              disabled={true}
            >
              Sold out
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
