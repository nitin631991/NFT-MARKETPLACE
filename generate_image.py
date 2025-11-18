from PIL import Image, ImageDraw, ImageFont
import random
import os

# Create a new image with RGB mode
width, height = 800, 800
image = Image.new('RGB', (width, height), color='black')
draw = ImageDraw.Draw(image)

# Generate random colors for a vibrant NFT-like image
colors = [
    (255, 0, 100),   # Pink
    (0, 255, 200),   # Cyan
    (255, 200, 0),   # Yellow
    (150, 0, 255),   # Purple
    (0, 255, 100),   # Green
    (255, 100, 0),   # Orange
]

# Draw abstract shapes
for i in range(20):
    x1 = random.randint(0, width)
    y1 = random.randint(0, height)
    x2 = random.randint(0, width)
    y2 = random.randint(0, height)
    color = random.choice(colors)
    
    # Draw circles
    size = random.randint(50, 200)
    draw.ellipse([x1, y1, x1 + size, y1 + size], fill=color, outline=None)
    
    # Draw rectangles
    x3 = random.randint(0, width)
    y3 = random.randint(0, height)
    w = random.randint(30, 150)
    h = random.randint(30, 150)
    color2 = random.choice(colors)
    draw.rectangle([x3, y3, x3 + w, y3 + h], fill=color2, outline=None)

# Add some lines
for i in range(10):
    x1 = random.randint(0, width)
    y1 = random.randint(0, height)
    x2 = random.randint(0, width)
    y2 = random.randint(0, height)
    color = random.choice(colors)
    draw.line([x1, y1, x2, y2], fill=color, width=random.randint(2, 5))

# Save the image
output_path = 'generated_nft_image.png'
image.save(output_path)
print(f"Image generated successfully: {output_path}")
print(f"Image size: {width}x{height} pixels")







