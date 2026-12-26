from PIL import Image, ImageDraw

path = r"C:\Users\User\Documents\Default Project\demo_anim.gif"
xs = [4, 8, 12, 16, 20, 24, 20, 16]
frames = []
for x in xs:
    im = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    draw = ImageDraw.Draw(im)
    draw.ellipse((x, 12, x + 8, 20), fill=(255, 70, 70, 255), outline=(0, 0, 0, 255))
    frames.append(im)
frames[0].save(
    path,
    save_all=True,
    append_images=frames[1:],
    duration=120,
    loop=0,
    disposal=2,
)
print(path)
