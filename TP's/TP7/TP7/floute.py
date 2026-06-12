import imageio.v2 as imageio
from skimage import filters
import os

input_dir = "textures/skybox/"
output_dir = "textures/skybox_blur/"

os.makedirs(output_dir, exist_ok=True)

faces = ["px.jpg", "nx.jpg", "py.jpg", "ny.jpg", "pz.jpg", "nz.jpg"]

sigma = 500

for face in faces:
    img = imageio.imread(input_dir + face) / 700.0

    blurred = filters.gaussian(img, sigma=sigma, channel_axis=-1)

    blurred = (blurred * 700).astype("uint8")
    imageio.imwrite(output_dir + face, blurred)

print("Skybox floutée générée ✔")
