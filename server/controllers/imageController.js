const supabase = require("../config/supabase");
const { v4: uuidv4 } = require("uuid");

exports.uploadProductImage = async (req, res) => {
  try {
    const { product_id, image_base64, file_type } = req.body;
    if (!product_id || !image_base64) return res.status(400).json({ success: false, message: "product_id and image_base64 required" });

    const base64Data = image_base64.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");
    const ext = file_type || "jpeg";
    const fileName = `products/${product_id}/${uuidv4()}.${ext}`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(fileName, buffer, { contentType: `image/${ext}`, upsert: false });

    if (uploadError) throw uploadError;

    const { data: urlData } = supabase.storage.from("product-images").getPublicUrl(fileName);
    const publicUrl = urlData.publicUrl;

    const { data: product } = await supabase.from("products").select("images").eq("id", product_id).single();
    const currentImages = product?.images || [];

    await supabase.from("products").update({
      image_url: currentImages.length === 0 ? publicUrl : (product?.image_url || publicUrl),
      images: [...currentImages, publicUrl]
    }).eq("id", product_id);

    res.json({ success: true, url: publicUrl, message: "Image uploaded" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteProductImage = async (req, res) => {
  try {
    const { product_id, image_url } = req.body;
    const { data: product } = await supabase.from("products").select("images, image_url").eq("id", product_id).single();
    const newImages = (product.images || []).filter(img => img !== image_url);
    await supabase.from("products").update({
      images: newImages,
      image_url: newImages[0] || null
    }).eq("id", product_id);
    res.json({ success: true, message: "Image removed" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};