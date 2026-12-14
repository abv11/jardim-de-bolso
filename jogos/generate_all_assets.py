from pathlib import Path
import random

from PIL import Image, ImageChops, ImageDraw


ROOT = Path(__file__).parent
ASSETS = ROOT / "assets"
CANVAS = 384
INK = "#5C4033"
PALETTE = {
    "blue": "#8FC5E2", "pink": "#F27E91", "raspberry": "#D875A0",
    "peach": "#F4B17D", "lemon": "#F5D86E", "lavender": "#AC9ACC",
    "orange": "#F4A069", "apple": "#E8848E", "gold": "#E9BC57",
    "mint": "#A8D4AF", "watermelon": "#68BFA1",
}
random.seed(37)


def color(value):
    value = value.lstrip("#")
    return tuple(int(value[index:index + 2], 16) for index in (0, 2, 4))


def canvas(size=CANVAS, background=(0, 0, 0, 0)):
    return Image.new("RGBA", (size, size), background)


def draw_watercolor_circle(image, box, fill, outline=INK, width=6, blush=False):
    draw = ImageDraw.Draw(image)
    draw.ellipse(box, fill=fill, outline=outline, width=width)
    x0, y0, x1, y1 = box
    wash = Image.new("RGBA", image.size, (0, 0, 0, 0))
    wd = ImageDraw.Draw(wash)
    wd.ellipse((x0 + (x1-x0)*0.13, y0 + (y1-y0)*0.07,
                x0 + (x1-x0)*0.68, y0 + (y1-y0)*0.62),
               fill=(255, 255, 255, 50))
    wash.putalpha(ImageChops.multiply(wash.getchannel("A"), image.getchannel("A")))
    image.alpha_composite(wash)
    if blush:
        draw_kawaii_face(image, (x0+x1)//2, (y0+y1)//2 + 13, (x1-x0)/250)


def draw_kawaii_face(image, cx, cy, scale=1.0, mood="happy"):
    draw = ImageDraw.Draw(image)
    radius = max(2, round(7 * scale))
    for x in (cx - 29*scale, cx + 29*scale):
        draw.ellipse((x-radius, cy-radius, x+radius, cy+radius), fill=INK)
        draw.ellipse((x-radius*.38, cy-radius*.72, x+radius*.05, cy-radius*.18), fill="white")
    for x in (cx - 48*scale, cx + 48*scale):
        draw.ellipse((x-13*scale, cy+14*scale, x+13*scale, cy+26*scale), fill="#FF9AA2")
    if mood == "surprised":
        draw.ellipse((cx-5*scale, cy+14*scale, cx+5*scale, cy+29*scale), fill=INK)
    elif mood == "sad":
        draw.arc((cx-12*scale, cy+15*scale, cx+12*scale, cy+34*scale),
                 200, 340, fill=INK, width=max(2, round(4*scale)))
    else:
        draw.arc((cx-13*scale, cy+9*scale, cx+13*scale, cy+30*scale),
                 15, 165, fill=INK, width=max(2, round(4*scale)))


def watercolor_texture(image, count=140):
    overlay = Image.new("RGBA", image.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    for _ in range(count):
        x, y = random.randrange(image.width), random.randrange(image.height)
        radius = random.choice((1, 2, 3))
        draw.ellipse((x-radius, y-radius, x+radius, y+radius),
                     fill=(255, 255, 255, random.randrange(13, 37)))
    overlay.putalpha(ImageChops.multiply(overlay.getchannel("A"), image.getchannel("A")))
    image.alpha_composite(overlay)


def save(image, filename, size):
    dimensions = (size, size) if isinstance(size, int) else size
    image = image.resize(dimensions, Image.Resampling.LANCZOS)
    image.save(ASSETS / filename, "PNG", optimize=True)


def draw_fruit(index):
    image = canvas()
    draw = ImageDraw.Draw(image)
    fill = tuple(PALETTE.values())[index]
    if index == 0:
        draw_watercolor_circle(image, (70, 72, 314, 316), fill, blush=True)
        for box in ((111, 54, 194, 129), (174, 53, 258, 132)):
            draw_watercolor_circle(image, box, "#78B7D6", width=4)
        draw.polygon(((160, 90), (169, 39), (190, 84), (225, 34),
                      (218, 91), (256, 63), (239, 112)), fill="#8DBF86")
    elif index == 1:
        draw.polygon(((192, 335), (89, 205), (83, 151), (117, 103),
                      (157, 105), (190, 129), (222, 104), (263, 111),
                      (298, 158), (283, 216)), fill=fill, outline=INK, width=6)
        draw.polygon(((114, 111), (142, 65), (177, 108), (197, 60),
                      (233, 108), (267, 72), (268, 132)), fill="#8DBF86")
        for x, y in ((126,159),(172,151),(222,161),(110,207),(156,216),
                     (205,216),(255,210),(139,264),(190,278),(238,263)):
            draw.ellipse((x-4,y-8,x+4,y+8), fill="#FFE7A8")
        draw_kawaii_face(image, 190, 215, .85)
    elif index == 2:
        for x, y, radius in ((137,120,67),(223,116,68),(105,197,67),
                             (189,190,69),(267,197,64),(139,272,61),
                             (219,276,60),(187,322,48)):
            draw_watercolor_circle(image, (x-radius,y-radius,x+radius,y+radius), fill, width=4)
        draw.polygon(((105,112),(132,64),(165,111),(195,55),(221,106),
                      (270,68),(277,127)), fill="#8DBF86")
        draw_kawaii_face(image, 190, 207, .8)
    elif index in (3, 4, 5, 6, 8, 9):
        if index == 3:
            draw_watercolor_circle(image, (72,70,308,313), fill, blush=True)
            draw_watercolor_circle(image, (157,49,221,113), "#A4C58C", width=4)
            draw.line((187,80,209,38), fill=INK, width=8)
        elif index == 4:
            draw_watercolor_circle(image, (53,122,331,267), fill, blush=True)
            draw.polygon(((70,150),(32,187),(74,203)), fill=fill, outline=INK, width=5)
            draw.polygon(((314,150),(352,187),(310,203)), fill=fill, outline=INK, width=5)
            draw.line((186,125,198,92), fill=INK, width=7)
        elif index == 5:
            draw_watercolor_circle(image, (79,54,305,320), fill, blush=True)
            draw.line((188,65,194,30), fill=INK, width=8)
            draw.ellipse((193,28,263,60), fill="#9FC58C", outline=INK, width=4)
        elif index == 6:
            draw_watercolor_circle(image, (71,65,309,303), fill, blush=True)
            for box in ((83,75,297,289),(110,98,270,271)):
                draw.arc(box, 195, 335, fill="#FFD49D", width=5)
            draw.ellipse((177,37,220,91), fill="#9FC58C", outline=INK, width=4)
        elif index == 8:
            draw_watercolor_circle(image, (66,73,318,317), fill, blush=True)
            draw.polygon(((112,124),(139,68),(178,118),(197,54),
                          (223,117),(265,76),(266,139)), fill="#8DBF86")
        else:
            draw_watercolor_circle(image, (45,108,339,274), fill, blush=True)
            for x in (98,145,192,239,286):
                draw.arc((x-48,105,x+48,277),260,100,fill="#D2E8B4",width=10)
    elif index == 7:
        draw.ellipse((81,106,196,302), fill=fill, outline=INK, width=6)
        draw.ellipse((184,106,299,302), fill=fill, outline=INK, width=6)
        draw.ellipse((91,157,290,327), fill=fill, outline=INK, width=6)
        draw.line((189,116,201,60), fill=INK, width=8)
        draw.ellipse((202,57,270,91), fill="#8DBF86", outline=INK, width=4)
        draw_kawaii_face(image, 190, 217, .88)
    else:
        draw_watercolor_circle(image, (47,50,337,338), "#70C5A5", width=7)
        draw.ellipse((68,71,316,318), fill="#F28C9D", outline=INK, width=5)
        draw.ellipse((89,93,296,297), fill="#F9B8AA", outline=INK, width=4)
        for x, y in ((126,142),(254,177),(151,257),(235,276),(104,215)):
            draw.ellipse((x-6,y-12,x+6,y+12), fill=INK)
        for x in (82,132,182,232,282):
            draw.arc((x-33,49,x+33,339),265,95,fill="#4F9F83",width=7)
        draw_kawaii_face(image, 190, 194, 1.36)
    watercolor_texture(image)
    return image


def draw_bunny(sad=False):
    image = canvas()
    draw = ImageDraw.Draw(image)
    for box, angle in (((91,13,157,205),-10),((221,13,287,205),38 if sad else 10)):
        ear = Image.new("RGBA", (76, 195), (0,0,0,0))
        ed = ImageDraw.Draw(ear)
        ed.rounded_rectangle((7,6,69,189), 31, fill="#FFF9F0", outline=INK, width=5)
        ed.rounded_rectangle((24,26,52,157), 15, fill="#F3B2BB")
        ear = ear.rotate(angle, resample=Image.Resampling.BICUBIC, expand=True)
        image.alpha_composite(ear, (box[0], box[1]))
    draw_watercolor_circle(image, (57,106,327,353), "#FFF9F0", blush=True)
    draw_watercolor_circle(image, (83,64,301,282), "#FFF9F0")
    if sad:
        draw_kawaii_face(image, 192, 167, .88, "surprised")
    else:
        draw_kawaii_face(image, 192, 167, .88)
        draw.rounded_rectangle((111,23,273,104), 24, fill="#FFFDF8", outline=INK, width=5)
        draw.ellipse((167,7,213,50), fill="#F3B2BB", outline=INK, width=4)
    watercolor_texture(image, 110)
    return image


def draw_bowl():
    image = canvas()
    draw = ImageDraw.Draw(image)
    draw.ellipse((62,78,322,174), fill="#F8E7C7", outline=INK, width=6)
    draw.polygon(((70,130),(102,284),(147,329),(238,329),(281,284),(314,130)),
                 fill="#B7D9D1", outline=INK, width=7)
    draw.ellipse((65,83,319,166), fill="#D7EEE4", outline=INK, width=5)
    draw.ellipse((99,111,285,157), fill="#FFF8F0")
    draw_kawaii_face(image, 192, 220, .78)
    watercolor_texture(image, 100)
    return image


def draw_small_item(kind):
    image = canvas()
    draw = ImageDraw.Draw(image)
    if kind == "flour":
        draw.polygon(((111,76),(267,76),(290,319),(89,319)), fill="#FFF9EF", outline=INK, width=7)
        draw.rounded_rectangle((132,48,247,101), 15, fill="#E4CDAF", outline=INK, width=4)
        draw.rounded_rectangle((112,155,269,246), 17, fill="#E6D3BE", outline=INK, width=4)
    elif kind == "milk":
        draw.polygon(((123,114),(261,114),(280,321),(105,321)), fill="#F7FCF5", outline=INK, width=7)
        draw.polygon(((139,115),(148,65),(233,65),(244,115)), fill="#F7FCF5", outline=INK, width=6)
        draw.rounded_rectangle((153,35,229,76), 11, fill="#A9D7E8", outline=INK, width=4)
        draw.rounded_rectangle((127,161,256,217), 12, fill="#B8D9E7", outline=INK, width=4)
    elif kind == "sugar":
        draw.rounded_rectangle((96,107,288,322), 34, fill="#F7DCE4", outline=INK, width=7)
        draw.rounded_rectangle((116,75,268,129), 18, fill="#E9BFCB", outline=INK, width=5)
    elif kind == "egg":
        for box in ((64,133,197,318),(139,77,270,289),(218,135,341,320)):
            draw.ellipse(box, fill="#FFF7E9", outline=INK, width=6)
    elif kind == "strawberry":
        draw.polygon(((190,333),(88,194),(84,145),(121,105),(163,108),
                      (191,130),(221,105),(263,111),(298,155),(283,215)),
                     fill="#F47C91", outline=INK, width=6)
        draw.polygon(((116,111),(142,65),(177,108),(199,60),(234,108),
                      (268,72),(268,130)), fill="#8DBF86")
        for x,y in ((136,162),(185,153),(238,167),(150,225),(238,230),(190,280)):
            draw.ellipse((x-4,y-7,x+4,y+7), fill="#FFE7A8")
    elif kind == "chocolate":
        draw.rounded_rectangle((75,68,310,321), 22, fill="#765044", outline=INK, width=7)
        for x in (151,234):
            for y in (157,239):
                draw.rounded_rectangle((x-31,y-31,x+31,y+31), 10, fill="#A76E57", outline=INK, width=4)
    elif kind == "butter":
        draw.polygon(((79,157),(235,91),(316,249),(129,318)), fill="#F7D979", outline=INK, width=7)
    else:
        draw.rounded_rectangle((126,118,260,321), 35, fill="#E5D6C8", outline=INK, width=6)
        draw.rounded_rectangle((153,73,232,134), 18, fill="#A9D7E8", outline=INK, width=5)
    draw_kawaii_face(image, 192, 250, .55)
    watercolor_texture(image, 80)
    return image


def draw_dish(kind):
    image = canvas()
    draw = ImageDraw.Draw(image)
    if kind == "cake":
        draw.ellipse((39,264,346,347), fill="#E5CBB7", outline=INK, width=6)
        draw.rounded_rectangle((81,143,306,282), 25, fill="#F5C4C5", outline=INK, width=6)
        draw.rectangle((83,190,304,221), fill="#FFF9EF")
        draw.ellipse((84,91,303,193), fill="#FFF5EC", outline=INK, width=6)
        for x,y in ((132,103),(192,74),(249,106)):
            draw.ellipse((x-26,y-25,x+26,y+26), fill="#F47C91", outline=INK, width=4)
    elif kind == "cupcake":
        draw.polygon(((100,173),(285,173),(256,328),(129,328)), fill="#D59A74", outline=INK, width=6)
        for y in (215,260,300):
            draw.line((142,y,242,y), fill="#B6785E", width=5)
        for box in ((97,105,287,235),(123,55,262,167),(147,20,232,110)):
            draw.ellipse(box, fill="#9B6A83", outline=INK, width=6)
        draw.ellipse((178,8,207,41), fill="#F47C91")
    elif kind == "pie":
        draw.ellipse((42,187,344,337), fill="#E3B885", outline=INK, width=7)
        draw.ellipse((63,146,323,301), fill="#F1C98E", outline=INK, width=6)
        for x,y in ((130,211),(196,192),(258,220)):
            draw.line((x-33,y+32,x+33,y-32), fill="#FFF1D1", width=10)
    elif kind == "cookie":
        for x,y,r in ((127,153,76),(235,149,74),(184,248,77)):
            draw.ellipse((x-r,y-r,x+r,y+r), fill="#E9C587", outline=INK, width=6)
        for x,y in ((132,145),(236,140),(185,248),(271,213),(106,236)):
            draw.ellipse((x-9,y-9,x+9,y+9), fill="#8B5E4E")
    else:
        draw.ellipse((70,132,315,346), fill="#9C81B0", outline=INK, width=6)
        for x,y,r in ((81,83,30),(151,54,34),(229,70,30),(300,112,25)):
            draw.ellipse((x-r,y-r,x+r,y+r), fill="#DCCFE2", outline=INK, width=3)
        draw_kawaii_face(image, 192, 234, .9, "sad")
    if kind != "burnt":
        draw_kawaii_face(image, 192, 228, .58)
    watercolor_texture(image, 100)
    return image


def draw_coin():
    image = canvas()
    draw_watercolor_circle(image, (42,42,342,342), "#E9BC57", width=10)
    draw = ImageDraw.Draw(image)
    draw.ellipse((70,70,314,314), outline="#FFF0B7", width=7)
    draw.ellipse((132,152,188,211), fill="#FFF2C2", outline=INK, width=5)
    for x,y,r in ((110,128,26),(156,112,30),(207,130,27),(130,199,26),(191,198,27)):
        draw.ellipse((x-r,y-r,x+r,y+r), fill="#FFF2C2", outline=INK, width=4)
    watercolor_texture(image, 120)
    return image


def draw_cat(kind):
    image = canvas()
    draw = ImageDraw.Draw(image)
    draw.polygon(((80,160),(91,43),(174,115)), fill="#F3E8D9", outline=INK, width=7)
    draw.polygon(((208,116),(297,44),(306,165)), fill="#F3E8D9", outline=INK, width=7)
    draw.ellipse((49,93,338,351), fill="#F3E8D9", outline=INK, width=8)
    if kind == "siamese":
        draw.ellipse((59,98,328,270), fill="#C5A88E")
        draw.ellipse((120,214,267,344), fill="#F8EFE2")
        facecolor = "#E8DAC8"
    elif kind == "ginger":
        draw.ellipse((50,96,336,350), fill="#E9A268")
        for x in (116,190,264):
            draw.arc((x-35,115,x+35,240), 65, 285, fill="#C5794C", width=8)
        facecolor = "#E9A268"
    elif kind == "white":
        draw.ellipse((53,98,334,351), fill="#FFFCF5")
        facecolor = "#FFFCF5"
    else:
        draw.ellipse((55,98,335,351), fill="#F2DFCA")
        draw.polygon(((54,188),(123,148),(159,219),(128,288)), fill="#D98C71")
        draw.polygon(((216,218),(269,145),(333,196),(295,281)), fill="#737D91")
        facecolor = "#F2DFCA"
    draw.ellipse((106,176,174,257), fill="#82B7A2", outline=INK, width=5)
    draw.ellipse((217,176,285,257), fill="#82B7A2", outline=INK, width=5)
    for x in (139,250):
        draw.ellipse((x-10,187,x+10,243), fill=INK)
        draw.ellipse((x-5,192,x+2,203), fill="#FFFFFF")
    draw.ellipse((177,249,210,270), fill="#D9878D")
    draw.line((193,266,193,279), fill=INK, width=4)
    draw.arc((173,264,194,287), 5, 115, fill=INK, width=4)
    draw.arc((193,264,214,287), 65, 175, fill=INK, width=4)
    for y in (256,275):
        draw.line((90,y,160,y+9), fill=INK, width=3)
        draw.line((226,y+9,298,y), fill=INK, width=3)
    draw.ellipse((85,253,119,272), fill="#FF9AA2")
    draw.ellipse((272,253,306,272), fill="#FF9AA2")
    watercolor_texture(image, 100)
    return image


def draw_room():
    image = Image.new("RGBA", (800, 500), (255, 248, 240, 255))
    draw = ImageDraw.Draw(image)
    draw.rectangle((0,0,800,330), fill="#F5DFD5")
    draw.rectangle((0,329,800,500), fill="#D7AE82")
    for y in range(345,500,38):
        draw.line((0,y,800,y), fill="#B88962", width=3)
    for x in range(0,800,135):
        draw.line((x,330,x,500), fill="#B88962", width=3)
    draw.rectangle((42,42,758,329), outline="#D4A373", width=9)
    draw.rounded_rectangle((88,78,286,238), 16, fill="#D6E8D7", outline="#D4A373", width=8)
    draw.line((187,79,187,237), fill="#D4A373", width=6)
    draw.line((89,157,285,157), fill="#D4A373", width=6)
    draw.ellipse((610,66,699,155), fill="#FFECB8")
    draw.rectangle((584,258,713,330), fill="#E4CFAF")
    for x in (76,738):
        draw.rectangle((x,235,x+35,329), fill="#9AB98E")
        draw.ellipse((x-20,210,x+58,287), fill="#9AB98E")
    draw.rectangle((0,325,800,340), fill="#B88962")
    return image


def draw_furniture(kind):
    image = canvas()
    draw = ImageDraw.Draw(image)
    if kind == "bed_pink":
        draw.rounded_rectangle((48,160,337,319), 34, fill="#E9A8B5", outline=INK, width=8)
        draw.rounded_rectangle((70,127,317,222), 30, fill="#FFD6E0", outline=INK, width=6)
        draw.ellipse((107,151,183,222), fill="#FFF8F0", outline=INK, width=4)
    elif kind == "house_wood":
        draw.polygon(((44,155),(190,38),(344,155)), fill="#B98058", outline=INK, width=8)
        draw.rounded_rectangle((72,148,308,329), 15, fill="#D3A071", outline=INK, width=7)
        draw.arc((143,210,238,335), 180, 360, fill=INK, width=7)
    elif kind == "scratcher":
        draw.ellipse((49,290,333,349), fill="#C9A987", outline=INK, width=6)
        draw.rounded_rectangle((136,67,252,304), 22, fill="#D2AE83", outline=INK, width=6)
        for y in range(95,286,24):
            draw.line((147,y,241,y), fill="#AF895F", width=3)
        draw.ellipse((108,46,279,122), fill="#C9A987", outline=INK, width=6)
    elif kind == "yarn":
        draw.ellipse((62,81,318,337), fill="#C8B6E2", outline=INK, width=7)
        for box in ((83,105,295,312),(110,130,267,286)):
            draw.arc(box, 200, 530, fill="#A591C8", width=9)
        draw.line((263,119,348,57), fill=INK, width=5)
    else:
        draw.ellipse((48,125,338,284), fill="#B7D9D1", outline=INK, width=7)
        draw.polygon(((58,204),(328,204),(286,307),(102,307)), fill="#9EC8BD", outline=INK, width=6)
    watercolor_texture(image, 80)
    return image


def draw_card(kind):
    image = canvas()
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((25,18,359,366), 28, fill="#FFFDF8", outline="#D4A373", width=9)
    draw.rounded_rectangle((44,38,340,346), 22, fill="#F8ECDD", outline=INK, width=4)
    if kind == "back":
        draw.rounded_rectangle((59,54,325,330), 18, fill="#E3D8ED", outline="#9E8DB8", width=4)
        for x in range(80,316,45):
            for y in range(75,316,45):
                draw.ellipse((x-10,y-10,x+10,y+10), fill="#FFF8F0")
        draw_watercolor_circle(image,(139,131,244,237),"#F4B0BF",width=4,blush=True)
    elif kind == "fish":
        draw.ellipse((93,104,289,267), fill="#A9D6DF", outline=INK, width=7)
        draw.polygon(((104,184),(50,130),(54,235)), fill="#83BACB", outline=INK, width=6)
        draw.ellipse((235,153,251,169), fill=INK)
        draw.arc((126,138,272,241), 20, 160, fill="#FFF6DD", width=6)
    elif kind == "yarn":
        draw_watercolor_circle(image,(76,71,310,305),"#C8B6E2",width=7)
        for box in ((99,93,288,282),(126,119,265,261)):
            draw.arc(box,200,530,fill="#A591C8",width=9)
        draw.line((259,105,327,54),fill=INK,width=6)
    elif kind == "nap":
        draw_watercolor_circle(image,(75,98,309,301),"#F3D0C6",width=7)
        draw.arc((137,178,180,215), 15, 165, fill=INK, width=6)
        draw.arc((207,178,250,215), 15, 165, fill=INK, width=6)
        draw.text((257,84),"Z",fill="#9C87B6",stroke_width=1,stroke_fill="#9C87B6")
    else:
        draw_watercolor_circle(image,(75,98,309,301),"#F4B1BD",width=7)
        draw_kawaii_face(image,192,196,.9)
        for x,y in ((101,111),(275,108),(293,265)):
            draw.line((x-8,y,x+8,y),fill="#D990A0",width=4)
            draw.line((x,y-8,x,y+8),fill="#D990A0",width=4)
    watercolor_texture(image, 90)
    return image


def main():
    ASSETS.mkdir(exist_ok=True)
    expected_sizes = {
        "coin_paw.png": (96, 96),
        "bunny_happy.png": (256, 256),
        "bunny_sad.png": (256, 256),
        "bowl.png": (256, 256),
        "room_bg.png": (800, 500),
    }
    expected_sizes.update({
        "fruit_{}.png".format(index): (round(40 + (250 - 40) * index / 10),) * 2
        for index in range(11)
    })
    expected_sizes.update({
        "ing_{}.png".format(name): (64, 64)
        for name in ("flour","milk","sugar","egg","strawberry","chocolate","butter","vanilla")
    })
    expected_sizes.update({
        "dish_{}.png".format(name): (96, 96)
        for name in ("cake","cupcake","pie","cookie","burnt")
    })
    expected_sizes.update({
        "item_{}.png".format(name): (192, 192)
        for name in ("bed_pink","house_wood","scratcher","yarn","bowl")
    })
    expected_sizes.update({
        "cat_{}.png".format(name): (96, 96)
        for name in ("calico","siamese","ginger","white")
    })
    expected_sizes.update({
        "card_{}.png".format(name): (140, 190)
        for name in ("back","fish","yarn","nap","purr")
    })
    save(draw_coin(), "coin_paw.png", 96)
    for index in range(11):
        size = round(40 + (250 - 40) * index / 10)
        save(draw_fruit(index), "fruit_{}.png".format(index), size)
    save(draw_bunny(), "bunny_happy.png", 256)
    save(draw_bunny(True), "bunny_sad.png", 256)
    save(draw_bowl(), "bowl.png", 256)
    for name in ("flour","milk","sugar","egg","strawberry","chocolate","butter","vanilla"):
        save(draw_small_item(name), "ing_{}.png".format(name), 64)
    for name in ("cake","cupcake","pie","cookie","burnt"):
        save(draw_dish(name), "dish_{}.png".format(name), 96)
    save(draw_room(), "room_bg.png", (800, 500))
    for name in ("bed_pink","house_wood","scratcher","yarn","bowl"):
        save(draw_furniture(name), "item_{}.png".format(name), 192)
    for name in ("calico","siamese","ginger","white"):
        save(draw_cat(name), "cat_{}.png".format(name), 96)
    for name in ("back","fish","yarn","nap","purr"):
        save(draw_card(name), "card_{}.png".format(name), (140, 190))
    files = sorted(ASSETS.glob("*.png"))
    actual_names = {path.name for path in files}
    if actual_names != set(expected_sizes):
        raise RuntimeError(
            "Asset names do not match. Missing: {}; unexpected: {}".format(
                sorted(set(expected_sizes) - actual_names),
                sorted(actual_names - set(expected_sizes)),
            )
        )
    for path in files:
        with Image.open(path) as image:
            if image.format != "PNG" or image.mode != "RGBA":
                raise RuntimeError("Invalid PNG or alpha channel: {}".format(path.name))
            if image.size != expected_sizes[path.name]:
                raise RuntimeError(
                    "Invalid dimensions for {}: expected {}, got {}".format(
                        path.name, expected_sizes[path.name], image.size
                    )
                )
            if path.name != "room_bg.png":
                alpha = image.getchannel("A")
                corners = ((0,0),(image.width-1,0),(0,image.height-1),(image.width-1,image.height-1))
                if any(alpha.getpixel(point) != 0 for point in corners):
                    raise RuntimeError("Expected transparent corners: {}".format(path.name))
    print("Generated and validated {} PNG assets in {}".format(len(expected_sizes), ASSETS))
    for path in files:
        with Image.open(path) as image:
            print("{}: {}x{}".format(path.name, image.width, image.height))


if __name__ == "__main__":
    main()
