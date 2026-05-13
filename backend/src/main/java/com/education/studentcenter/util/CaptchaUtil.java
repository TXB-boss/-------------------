package com.education.studentcenter.util;

import jakarta.servlet.http.HttpServletResponse;
import lombok.Data;
import org.springframework.stereotype.Component;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.util.Base64;
import java.util.Map;
import java.util.Random;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

@Component
public class CaptchaUtil {
    private static final int WIDTH = 120;
    private static final int HEIGHT = 40;
    private static final int CODE_LENGTH = 4;
    private static final String CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final Random RANDOM = new Random();
    
    // 使用内存存储验证码，不依赖 Redis
    private static final Map<String, CaptchaStore> CAPTCHA_STORE = new ConcurrentHashMap<>();
    
    @Data
    private static class CaptchaStore {
        private final String code;
        private final long expireTime;
        
        public CaptchaStore(String code, long expireTime) {
            this.code = code;
            this.expireTime = expireTime;
        }
    }

    public CaptchaInfo generateCaptcha() {
        String captchaId = UUID.randomUUID().toString();
        StringBuilder code = new StringBuilder();
        
        for (int i = 0; i < CODE_LENGTH; i++) {
            code.append(CHARS.charAt(RANDOM.nextInt(CHARS.length())));
        }

        BufferedImage image = new BufferedImage(WIDTH, HEIGHT, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = image.createGraphics();

        g.setColor(new Color(240, 240, 240));
        g.fillRect(0, 0, WIDTH, HEIGHT);

        g.setFont(new Font("Arial", Font.BOLD, 28));
        for (int i = 0; i < CODE_LENGTH; i++) {
            g.setColor(new Color(RANDOM.nextInt(100), RANDOM.nextInt(100), RANDOM.nextInt(100)));
            g.drawString(String.valueOf(code.charAt(i)), i * 28 + 10, 30);
        }

        for (int i = 0; i < 50; i++) {
            g.setColor(new Color(RANDOM.nextInt(255), RANDOM.nextInt(255), RANDOM.nextInt(255)));
            g.drawLine(RANDOM.nextInt(WIDTH), RANDOM.nextInt(HEIGHT), RANDOM.nextInt(WIDTH), RANDOM.nextInt(HEIGHT));
        }

        g.dispose();

        // 存储到内存，5分钟过期
        long expireTime = System.currentTimeMillis() + TimeUnit.MINUTES.toMillis(5);
        CAPTCHA_STORE.put(captchaId, new CaptchaStore(code.toString(), expireTime));
        
        // 清理过期的验证码
        cleanExpiredCaptcha();

        return new CaptchaInfo(captchaId, code.toString(), image);
    }

    public boolean verifyCaptcha(String captchaId, String code) {
        if (captchaId == null || captchaId.isEmpty() || code == null) {
            return false;
        }
        
        CaptchaStore store = CAPTCHA_STORE.get(captchaId);
        if (store == null) {
            return false;
        }
        
        // 检查是否过期
        if (System.currentTimeMillis() > store.getExpireTime()) {
            CAPTCHA_STORE.remove(captchaId);
            return false;
        }
        
        // 验证成功后删除
        boolean result = store.getCode().equalsIgnoreCase(code);
        if (result) {
            CAPTCHA_STORE.remove(captchaId);
        }
        
        return result;
    }

    private void cleanExpiredCaptcha() {
        long now = System.currentTimeMillis();
        CAPTCHA_STORE.entrySet().removeIf(entry -> 
            now > entry.getValue().getExpireTime());
    }

    public String captchaToBase64(BufferedImage image) {
        try {
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            ImageIO.write(image, "png", baos);
            byte[] imageBytes = baos.toByteArray();
            return "data:image/png;base64," + Base64.getEncoder().encodeToString(imageBytes);
        } catch (Exception e) {
            e.printStackTrace();
            return "";
        }
    }

    public void writeCaptchaToResponse(CaptchaInfo captchaInfo, HttpServletResponse response) throws Exception {
        response.setContentType("image/png");
        response.setHeader("Cache-Control", "no-store, no-cache");
        response.setHeader("X-Captcha-Id", captchaInfo.getCaptchaId());
        ImageIO.write(captchaInfo.getImage(), "png", response.getOutputStream());
    }

    @Data
    public static class CaptchaInfo {
        private final String captchaId;
        private final String code;
        private final BufferedImage image;

        public CaptchaInfo(String captchaId, String code, BufferedImage image) {
            this.captchaId = captchaId;
            this.code = code;
            this.image = image;
        }
    }
}
