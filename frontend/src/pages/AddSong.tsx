import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStellarWallet } from "../context/StellarWalletContext";
import { useToastStore } from "../store/toastStore";
import { Upload, Music, FileText, ArrowLeft, ArrowRight } from "lucide-react";
import { Stepper } from "../components/Stepper";
import { addNotification } from "../utils/notifications";
import { uploadSong } from "../api/uploadClient";
import { useSongStore } from "../store/songStore";

const AddSong = () => {
  const { address } = useStellarWallet();
  const navigate = useNavigate();
  const { addToast } = useToastStore();

  const [currentStep, setCurrentStep] = useState(0);

  const [formData, setFormData] = useState({
    title: "",
    artist: "",
    genre: "",
    coverArt: "",
    audioUrl: "",
    price: "0",
  });

  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const steps = [
    { title: "Track Details", description: "Basic info" },
    { title: "Media Files", description: "Upload files" },
    { title: "Stellar Pricing", description: "XLM pricing & publish" },
  ];

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "audio" | "cover",
  ) => {
    const file = e.target.files?.[0] || null;
    if (type === "audio") {
      setAudioFile(file);
    } else {
      setCoverFile(file);
    }
  };

  const validateStep = (stepIndex: number): boolean => {
    if (stepIndex === 0) {
      if (
        !formData.title.trim() ||
        !formData.artist.trim() ||
        !formData.genre
      ) {
        addToast(
          "Please fill in all required fields for track details.",
          "error",
        );
        return false;
      }
    } else if (stepIndex === 1) {
      if (!audioFile) {
        addToast("Please upload an audio file.", "error");
        return false;
      }
    } else if (stepIndex === 2) {
      const parsedPrice = Number.parseFloat(formData.price || "0");
      if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
        addToast("Please enter a valid non-negative price in XLM.", "error");
        return false;
      }
    }
    return true;
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      if (currentStep < steps.length - 1) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateStep(currentStep)) return;

    setIsSubmitting(true);

    try {
      const id = `song-${Date.now()}`;

      const payload = {
        id,
        title: formData.title.trim(),
        artist: formData.artist.trim(),
        artistId: address || "unknown",
        genre: formData.genre,
        price: formData.price || "0",
        coverArt: formData.coverArt,
        coverArtFile: coverFile || undefined,
        audioUrl: formData.audioUrl,
        audioFile: audioFile || undefined,
      };

      const res = await uploadSong(payload);

      if (res.ok && res.success) {
        addToast(
          res.publishedOnChain
            ? "Track uploaded and registered on Stellar!"
            : "Track uploaded and saved (pending on-chain publication).",
          "success",
        );

        const songData = res.data || res.song;
        if (songData) {
          useSongStore.getState().upsertSong({
            id: songData.id,
            title: songData.title,
            artist: songData.artist,
            artistId: songData.artistId,
            coverArt: songData.coverArt,
            audioUrl: songData.audioUrl,
            genre: songData.genre,
            duration: songData.duration,
            price:
              songData.price !== undefined
                ? String(songData.price)
                : formData.price || "0",
          });
        }

        addNotification(
          "Track Uploaded",
          `Successfully published ${formData.title} by ${formData.artist}`,
          "success",
        );

        navigate("/");
      } else {
        const errorMessage = res.error || "Unknown error occurred";
        addToast(`Error uploading song: ${errorMessage}`, "error");
        console.error("Upload failed:", res);
      }
    } catch (error) {
      console.error("Upload error:", error);
      addToast("Network error: Failed to upload song", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!address) {
    return (
      <div className="flex items-center justify-center py-12 px-4">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-(--accent-primary) mx-auto flex items-center justify-center">
            <Music className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-semibold">
            Connect Your Stellar Wallet
          </h2>
          <p className="max-w-sm text-(--text-secondary)">
            Connect your Stellar wallet (Freighter, Albedo, xBull, LOBSTR, or
            Rabet) to upload and register your tracks on the Stellar network.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-12 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-(--accent-primary) flex items-center justify-center">
              <Music className="w-6 h-6" />
            </div>
            <h1 className="text-4xl font-bold">Upload Your Track</h1>
          </div>
          <p className="text-(--text-tertiary) text-lg">
            Publish your music to Rhitta and register track metadata on Soroban
          </p>
        </div>

        <Stepper currentStep={currentStep} steps={steps} className="mb-12" />

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-8">
          {currentStep === 0 && (
            <div className="rounded-2xl border border-(--border) p-8 space-y-6 animate-in fade-in duration-300">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <FileText className="w-5 h-5 text-(--accent-primary)" />
                Track Details
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-(--text-tertiary) mb-2">
                    Track Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Enter your track title"
                    className="w-full px-4 py-3 bg-(--bg-tertiary) border border-(--border) rounded-xl text-(--text) placeholder:text-(--text-tertiary) focus:outline-none focus:ring-2 focus:ring-(--accent-primary)"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-(--text-tertiary) mb-2">
                    Artist Name
                  </label>
                  <input
                    type="text"
                    name="artist"
                    value={formData.artist}
                    onChange={handleInputChange}
                    placeholder="Your artist name"
                    className="w-full px-4 py-3 bg-(--bg-tertiary) border border-(--border) rounded-xl text-(--text) placeholder:text-(--text-tertiary) focus:outline-none focus:ring-2 focus:ring-(--accent-primary)"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-(--text-tertiary) mb-2">
                    Genre
                  </label>
                  <select
                    name="genre"
                    value={formData.genre}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-(--bg-tertiary) border border-(--border) rounded-xl text-(--text) placeholder:text-(--text-tertiary) focus:outline-none focus:ring-2 focus:ring-(--accent-primary)"
                  >
                    <option value="" className="bg-(--bg-secondary)">
                      Select Genre
                    </option>
                    <option value="Pop" className="bg-(--bg-secondary)">
                      Pop
                    </option>
                    <option value="Rock" className="bg-(--bg-secondary)">
                      Rock
                    </option>
                    <option value="Hip-Hop" className="bg-(--bg-secondary)">
                      Hip-Hop
                    </option>
                    <option value="Electronic" className="bg-(--bg-secondary)">
                      Electronic
                    </option>
                    <option value="Synthwave" className="bg-(--bg-secondary)">
                      Synthwave
                    </option>
                    <option value="Ambient" className="bg-(--bg-secondary)">
                      Ambient
                    </option>
                    <option value="EDM" className="bg-(--bg-secondary)">
                      EDM
                    </option>
                    <option value="Jazz" className="bg-(--bg-secondary)">
                      Jazz
                    </option>
                    <option value="Classical" className="bg-(--bg-secondary)">
                      Classical
                    </option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div className="rounded-2xl border border-(--border) p-8 space-y-6 animate-in fade-in duration-300">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Upload className="w-5 h-5 text-(--accent-primary)" />
                Media Files (Max 10MB each)
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Cover Art */}
                <div>
                  <label className="block text-sm font-medium text-(--text-secondary) mb-2">
                    Cover Art (Optional)
                  </label>

                  <label className="block">
                    <div className="relative cursor-pointer">
                      <div className="px-4 py-2 border-2 border-dashed border-(--border) rounded-lg text-center transition">
                        <span className="text-sm text-(--text-secondary)">
                          Upload an image file
                        </span>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, "cover")}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                    </div>
                  </label>
                  {coverFile && (
                    <p className="text-xs text-(--success) mt-2">
                      ✓ {coverFile.name}
                    </p>
                  )}
                </div>

                {/* Audio File */}
                <div>
                  <label className="block text-sm font-medium text-(--text-secondary) mb-2">
                    Audio File (Required)
                  </label>

                  <label className="block">
                    <div className="relative cursor-pointer">
                      <div className="px-4 py-2 border-2 border-dashed border-(--border) rounded-lg text-center transition">
                        <span className="text-sm text-(--text-secondary)">
                          Upload an audio file
                        </span>
                      </div>
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={(e) => handleFileChange(e, "audio")}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                    </div>
                  </label>
                  {audioFile && (
                    <p className="text-xs text-green-400 mt-2">
                      ✓ {audioFile.name}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="rounded-2xl border border-(--border) p-8 space-y-6 animate-in fade-in duration-300">
              <h2 className="text-xl font-semibold">
                Stellar On-Chain Registration
              </h2>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-(--text-secondary) mb-2">
                    Track Price (XLM)
                  </label>
                  <input
                    type="number"
                    name="price"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="0.00"
                    className="w-full px-4 py-3 bg-(--bg-tertiary) border border-(--border) rounded-xl text-(--text) placeholder:text-(--text-tertiary) focus:outline-none focus:ring-2 focus:ring-(--accent-primary)"
                  />
                  <p className="text-xs text-(--text-tertiary) mt-2">
                    Set to 0 for free streaming, or specify a price in XLM
                    stored in stroops on the Soroban contract.
                  </p>
                </div>

                <div className="bg-(--bg-tertiary) border border-(--border) rounded-lg p-4 space-y-1">
                  <p className="text-sm text-(--text-secondary)">
                    <span className="font-medium text-(--text)">
                      Publishing Account:
                    </span>{" "}
                    <span className="font-mono text-xs">{address}</span>
                  </p>
                  <p className="text-xs text-(--text-tertiary)">
                    Track metadata will be indexed in the database and submitted
                    to the Rhitta Soroban contract on Stellar Testnet.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={handlePrevStep}
              disabled={currentStep === 0}
              className="flex-1 py-3 px-4 bg-(--bg-secondary) hover:bg-(--bg-tertiary) border-2 border-(--border) disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition duration-200 flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous
            </button>

            {currentStep < steps.length - 1 ? (
              <button
                type="button"
                onClick={handleNextStep}
                className="flex-1 py-3 px-4 bg-(--accent-primary) hover:bg-(--accent-dark) text-white font-semibold rounded-lg transition duration-200 flex items-center justify-center gap-2"
              >
                Next
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 py-3 px-4 bg-(--accent-primary) hover:bg-(--accent-dark) text-white font-semibold rounded-lg transition duration-200 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Publishing...
                  </>
                ) : (
                  <>
                    <Music className="w-5 h-5" />
                    Publish Track on Stellar
                  </>
                )}
              </button>
            )}
          </div>
        </form>

        {/* Footer Note */}
        <p className="text-center text-sm text-(--text-tertiary) mt-8">
          Your track metadata is registered transparently on the Stellar Soroban
          ledger.
        </p>
      </div>
    </div>
  );
};

export default AddSong;
