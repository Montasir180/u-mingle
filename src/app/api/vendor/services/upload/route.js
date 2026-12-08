
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function POST(request) {
  try {
    // Check authentication
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json(
        { message: "Please login first." },
        { status: 401 }
      );
    }

    if (session.user.role !== "vendor") {
      return NextResponse.json(
        { message: "Only vendors can upload service images." },
        { status: 403 }
      );
    }

    // Check API key
    const apiKey = process.env.IMGBB_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { message: "ImgBB API key is not configured." },
        { status: 500 }
      );
    }

    // Get image from request
    const formData = await request.formData();
    const image = formData.get("image");

    if (!image || typeof image === "string") {
      return NextResponse.json(
        { message: "Please select an image." },
        { status: 400 }
      );
    }

    // Validate image type
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(image.type)) {
      return NextResponse.json(
        { message: "Only JPG, PNG and WEBP images are allowed." },
        { status: 400 }
      );
    }

    // Validate image size (5MB)
    if (image.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { message: "Image must be smaller than 5MB." },
        { status: 400 }
      );
    }

    // Convert image to Base64
    const buffer = Buffer.from(await image.arrayBuffer());
    const base64Image = buffer.toString("base64");

    // Prepare ImgBB request
    const uploadForm = new FormData();
    uploadForm.append("image", base64Image);

    // Upload to ImgBB
    const uploadResponse = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        body: uploadForm,
        cache: "no-store",
      }
    );

    const uploadResult = await uploadResponse.json();

    if (!uploadResponse.ok || !uploadResult.success) {
      console.error("ImgBB upload failed:", uploadResult);

      return NextResponse.json(
        {
          message:
            uploadResult.error?.message ||
            "Image upload failed. Please try again.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Image uploaded successfully.",
        url: uploadResult.data.display_url,
        deleteUrl: uploadResult.data.delete_url,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Image upload error:", error);

    return NextResponse.json(
      { message: "Something went wrong during image upload." },
      { status: 500 }
    );
  }
}
