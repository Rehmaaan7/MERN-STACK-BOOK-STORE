import { v2 as cloudinary } from "cloudinary";
import errorHandler from "../middlewares/error.js";

export const uploadToCloudinary = async (
  file,
  folder = "uploads",
  resourceType = "auto",
) => {
  try {
    if (!file) {
      return null;
    }

    const { public_id, secure_url } = await cloudinary.uploader.upload(
      file.tempFilePath,
      {
        folder,
        resource_type: resourceType,
      },
    );

    return {
      public_id,
      url: secure_url,
    };
  } catch (error) {
    console.log("error in cloudinary: ", error.message);
  }
};

export const deleteFromCloudinary = async (
  public_id,
  resourceType = "image",
) => {
  try {
    if (!public_id) {
      return null;
    }

    const result = await cloudinary.uploader.destroy(public_id, {
      resource_type: resourceType,
    });

    if (result.result !== "ok") {
      return null;
    }

    return result;
  } catch (error) {
    console.error(error);
    throw new errorHandler(error.message, 500);
  }
};
