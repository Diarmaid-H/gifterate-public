interface CardProps {
  id: string;
  externalId: string;
  image: string;
  title: string;
  price: string;
  link: string;
  location: string;
  //onDelete?: (id: string) => void;
}

const ProductCard = ({
  //id,
  image,
  title,
  price,
  link,
  location,
}: //onDelete,
CardProps) => {
  //product card width was 276px before, and image height was 280px, mx-8 on div
  return (
    <div className="relative flex w-full max-w-[310px] sm:max-w-[244px] flex-col overflow-hidden rounded-lg  hover:scale-[1.02] ease-in-out transition-all duration-400 my-4 sm:my-2">
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="relative mx-auto mt-6 md:mt-3 flex h-[270px] sm:h-[240px] w-full max-w-[280px] overflow-hidden rounded-lg"
      >
        <img
          className="object-cover w-full h-full rounded-lg cursor-pointer hover:opacity-90 transition-opacity duration-300"
          src={image}
          loading="lazy"
          alt="product image"
        />
      </a>
      <div className="mx-3.5 sm:mx-0 mt-3 pb-5 flex flex-col items-start">
        <a href={link} rel="noopener noreferrer" target="_blank">
          <h5 className="text-md font-montserrat tracking-tight text-[#0a1931] break-words overflow-hidden text-ellipsis line-clamp-2 my-2">
            {title}
          </h5>
        </a>
        <p className="text-sm italic text-gray-600">Ships from: {location}</p>
        <div
          data-testid="product-card-price"
          className="mt-2 flex items-center justify-between w-full"
        >
          <p className="text-2xl font-montserrat font-semibold text-[#0a1931]">
            {price}
          </p>
          {/* {onDelete && (
            <button
              onClick={() => onDelete(id)}
              className="ml-2 text-xs text-red-600 hover:text-red-800 cursor-pointer"
            >
              Delete
            </button>
          )} */}
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto flex items-center justify-center rounded-lg bg-[#0a1931] px-4 py-2 text-center text-xs font-medium text-white hover:bg-[#FFC759] hover:text-[#0a1931] transition-colors duration-300 focus:outline-none focus:ring-4 focus:ring-blue-300"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="mr-2 h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            Buy Now
          </a>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
