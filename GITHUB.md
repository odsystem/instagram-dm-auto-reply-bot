# Projeyi GitHub'a Gönderme

## 1. Git kurulumu (yüklü değilse)

1. [git-scm.com/download/win](https://git-scm.com/download/win) adresinden Windows için Git'i indirip kurun.
2. Kurulum sonrası **PowerShell** veya **CMD**'i kapatıp tekrar açın.
3. Kontrol: `git --version` yazın, sürüm görünmeli.

---

## 2. GitHub'da yeni depo oluşturma

1. [github.com](https://github.com) → giriş yapın.
2. Sağ üst **+** → **New repository**.
3. **Repository name:** `instagram-dm-auto-reply-bot` (veya istediğiniz isim).
4. **Public** seçin.
5. **"Add a README file"** işaretlemeyin (projede zaten var).
6. **Create repository** tıklayın.

---

## 3. Projeyi bilgisayarda Git ile bağlama ve gönderme

Proje klasöründe **PowerShell** veya **Git Bash** açın ve sırayla:

```powershell
cd c:\Users\RAVEN\Desktop\instagram

# Git deposu oluştur (henüz yapılmadıysa)
git init

# Tüm dosyaları ekle (.gitignore'dakiler hariç)
git add .

# İlk commit
git commit -m "Initial commit: Instagram DM Auto Reply Bot"

# Bu proje için repo URL'si (odsystem/instagram-dm-auto-reply-bot):
git remote add origin https://github.com/odsystem/instagram-dm-auto-reply-bot.git

# Ana dalı main yap (GitHub varsayılanı)
git branch -M main

# GitHub'a gönder
git push -u origin main
```

**Not:** `KULLANICI_ADINIZ` ve `instagram-dm-auto-reply-bot` kısımlarını kendi GitHub kullanıcı adınız ve oluşturduğunuz repo adıyla değiştirin.

---

## 4. İlk push'ta kullanıcı adı / şifre sorarsa

- **Şifre:** GitHub artık hesap şifresi kabul etmiyor. **Personal Access Token (PAT)** kullanın:
  1. GitHub → **Settings** → **Developer settings** → **Personal access tokens** → **Tokens (classic)**.
  2. **Generate new token** → repo yetkisi verin → token'ı kopyalayın.
  3. `git push` istediğinde **Password** kısmına bu token'ı yapıştırın.

- Veya **GitHub Desktop** kullanarak da repo oluşturup push edebilirsiniz; giriş için tarayıcı açılır.

---

## 5. Sonraki güncellemeler

Kod değiştirdikten sonra:

```powershell
cd c:\Users\RAVEN\Desktop\instagram
git add .
git commit -m "Ne değiştirdiğinizi kısaca yazın"
git push
```

Bu adımlarla proje GitHub'a gönderilmiş olur.
