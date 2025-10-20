import pygame
import sys

# 初始化 pygame
print("Initializing pygame...")
pygame.init()

# 设置显示模式
print("Setting display mode...")
screen = pygame.display.set_mode((640, 480))
pygame.display.set_caption("Pygame Test")

# 定义颜色
WHITE = (255, 255, 255)
RED = (255, 0, 0)
GREEN = (0, 255, 0)
BLUE = (0, 0, 255)

# 填充背景
print("Filling background...")
screen.fill(WHITE)

# 绘制一些形状
print("Drawing shapes...")
pygame.draw.rect(screen, RED, (50, 50, 100, 100))
pygame.draw.circle(screen, GREEN, (300, 100), 50)
pygame.draw.line(screen, BLUE, (100, 300), (500, 300), 5)

# 更新显示
print("Updating display...")
pygame.display.flip()

print("Pygame test completed successfully!")
print("You should see a window with a red rectangle, green circle, and blue line.")