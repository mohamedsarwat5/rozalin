import axios from "axios";
import React from "react";
import { NavLink, useParams } from "react-router-dom";
import Loading from "../Loading/Loading";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";

const fetchProducts = async () => {
  const baseUrl = import.meta.env.VITE_BASE_URL;
  const { data } = await axios.get(`${baseUrl}products`);
  return data;
};

export default function CategoryPage() {
  const { categoryName } = useParams();

  const {
    data: products,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
    select: (allProducts) =>
      allProducts.filter((product) =>
        (Array.isArray(product.category)
          ? product.category
          : [product.category]
        ).some(
          (category) => category.toLowerCase() === categoryName.toLowerCase(),
        ),
      ),
  });

  if (isLoading) return <Loading />;

  return (
    <div className="min-h-dvh ">
      <div className=" flex items-center justify-center flex-col ">
        <div className="flex items-center justify-center space-x-2">
          <i className="fa-solid fa-heart text-burgundy"></i>
          <h2 className="capitalize font-semibold text-xl">{categoryName}</h2>
          <i className="fa-solid fa-heart text-burgundy"></i>
        </div>
        {/* <h1 className="tracking-wider">Because you worth it</h1> */}
      </div>
      <div className="padding grid md:grid-cols-4 grid-cols-2 gap-3">
        {products?.map((product, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.7 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.35 }}
            className="mb-6 relative overflow-hidden"
          >
            {product.onSale && (
              <div className="bg-burgundy px-3 py-1 text-sm w-fit text-white absolute z-50">
                <h5>onsale</h5>
              </div>
            )}
            {product.onSale && (
              <div className="bg-burgundy px-3 py-1 text-sm w-fit text-white absolute z-50">
                <h5>onsale</h5>
              </div>
            )}
            {!product.inStock && (
              <span className="absolute bg-red-500 z-50 top-5 -right-11 lg:top-7 lg:-right-8 px-2 py-0.5 w-36 text-center rotate-45 text-white text-sm">
                {" "}
                Sold out
              </span>
            )}
            <NavLink to={`/details/${product._id}`}>
              <div className=" overflow-hidden mb-4 rounded-md aspect-2/3 ">
                {/* <img
                  src={product.colors[0].image}
                  alt=""
                  className="image w-full h-full object-cover"
                /> */}
                <img
                  // src={product.colors?.[0]?.images?.[0] || ""}
                  src={
                    product.colors?.[0]?.images?.[0] ||
                    product.colors?.[0]?.image
                  }
                  alt={product.name}
                  className="image w-full h-full object-cover"
                />
              </div>
              <div className="text-sm">
                <h3 className="capitalize font-medium text-burgundy truncate ">
                  {product.name}
                </h3>
                <p className="truncate capitalize text-xs mb-2">
                  {product.description}
                </p>

                <div className="flex items-center ">
                  <div className="flex items-center space-x-3 text-sm">
                    <h5
                      className={`font-medium ${product.onSale ? "line-through text-slate-500" : ""}`}
                    >
                      {product.price} LE
                    </h5>
                    {product.onSale ? (
                      <h5 className="font-medium">{product.salePrice} LE</h5>
                    ) : (
                      ""
                    )}
                  </div>
                  <div className="flex mt-1 items-center text-xs ml-auto">
                    <h6 className="">4.9</h6>
                    <i className="fa-solid fa-star text-[#ECB018]"></i>
                  </div>
                </div>
              </div>
            </NavLink>
          </motion.div>
        ))}
      </div>
      <div className="">
        {products?.length === 0 && (
          <div className="text-center">
            <h3 className="capitalize font-semibold text-xl">
              coming soon....
            </h3>
          </div>
        )}
      </div>
    </div>
  );
}
