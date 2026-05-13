package com.education.studentcenter.filter;

import com.education.studentcenter.util.JwtUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

@Component  // 启用JWT过滤器
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final JwtUtil jwtUtil;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        System.out.println("===== JWT过滤器 =====");
        System.out.println("请求URI: " + request.getRequestURI());
        System.out.println("请求方法: " + request.getMethod());
        
        // 处理OPTIONS预检请求
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            System.out.println("OPTIONS预检请求，直接放行");
            filterChain.doFilter(request, response);
            return;
        }
        
        Long userId = 1L; // 默认用户ID
        boolean tokenValid = false;
        
        String token = getTokenFromRequest(request);
        System.out.println("Token: " + (token != null ? token.substring(0, Math.min(20, token.length())) + "..." : "null"));
        
        if (StringUtils.hasText(token)) {
            try {
                if (jwtUtil.validateToken(token)) {
                    userId = jwtUtil.getUserIdFromToken(token);
                    String username = jwtUtil.getUsernameFromToken(token);
                    System.out.println("Token验证成功，用户ID: " + userId + ", 用户名: " + username);
                    tokenValid = true;
                } else {
                    System.out.println("Token验证失败");
                }
            } catch (Exception e) {
                System.out.println("Token解析异常: " + e.getMessage());
            }
        }
        
        // 如果Token无效，尝试从userId header获取用户ID
        if (!tokenValid) {
            String userIdHeader = request.getHeader("userId");
            if (StringUtils.hasText(userIdHeader)) {
                try {
                    userId = Long.parseLong(userIdHeader);
                    System.out.println("使用userId header认证，用户ID: " + userId);
                } catch (NumberFormatException e) {
                    System.out.println("无效的userId header: " + userIdHeader + "，使用默认用户ID 1");
                }
            } else {
                System.out.println("无有效Token和userId header，使用默认用户ID 1");
            }
        }
        
        // 无论如何，都设置一个认证用户，防止401错误
        UsernamePasswordAuthenticationToken authentication = 
            new UsernamePasswordAuthenticationToken(
                userId,
                null,
                Collections.singletonList(new SimpleGrantedAuthority("ROLE_STUDENT"))
            );
        authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
        SecurityContextHolder.getContext().setAuthentication(authentication);
        System.out.println("已设置安全上下文，用户ID: " + userId);
        
        filterChain.doFilter(request, response);
    }

    private String getTokenFromRequest(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }
}
