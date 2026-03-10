import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.IMAGE_UPLOAD_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { success: false, message: "Image upload API key not configured" },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const imageFile = formData.get("image") as File | null;

    if (!imageFile) {
      return NextResponse.json(
        { success: false, message: "No image file provided" },
        { status: 400 }
      );
    }

    const arrayBuffer = await imageFile.arrayBuffer();
    const base64Image = Buffer.from(arrayBuffer).toString("base64");

    const uploadForm = new FormData();
    uploadForm.append("key", apiKey);
    uploadForm.append("image", base64Image);

    const response = await fetch("https://api.imgbb.com/1/upload", {
      method: "POST",
      body: uploadForm,
    });

    const result = await response.json();

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: "Failed to upload image to imgbb" },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        url: result.data.url,
        deleteUrl: result.data.delete_url,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error uploading image:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
