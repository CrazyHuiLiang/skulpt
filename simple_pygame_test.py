import pygame
print("Pygame module imported successfully!")
print("Available pygame attributes:", dir(pygame))

# 测试初始化
pygame.init()
print("Pygame initialized!")

# 测试创建 Surface
screen = pygame.display.set_mode((400, 300))
print("Display surface created!")

# 测试颜色和绘制
red = (255, 0, 0)
screen.fill(red)
print("Screen filled with red!")

# 测试 Rect
rect = pygame.Rect(10, 10, 50, 50)
print("Rect created:", rect.x, rect.y, rect.width, rect.height)

# 测试时钟
clock = pygame.time.Clock()
print("Clock created!")

print("All basic pygame tests passed!")