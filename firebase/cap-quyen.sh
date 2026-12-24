#!/usr/bin/env bash
# Chạy MỘT LẦN trong Google Cloud Shell để kho GitHub này được tự đăng trang lên
# https://so-biet-minh.web.app. Không tạo mật khẩu hay khoá bí mật nào.
# Quyền cấp ra chỉ gồm việc đăng trang (Hosting), không đọc hay sửa được dữ liệu học sinh.
# Chạy lại nhiều lần cũng không sao.
set -euo pipefail

DU_AN="so-biet-minh"
KHO_ID="1475616277"            # số định danh của kho nguyenvandai2710210-sys/so-biet-minh
TEN="github-dang-trang"
SA="$TEN@$DU_AN.iam.gserviceaccount.com"
export CLOUDSDK_CORE_DISABLE_PROMPTS=1

thu() { local i; for i in 1 2 3 4 5 6; do if "$@" >/dev/null 2>/tmp/loi-cap-quyen; then return 0; fi; sleep "${CHO:-8}"; done; cat /tmp/loi-cap-quyen >&2; return 1; }
trap 'echo; echo "CHUA XONG. Hay chup man hinh nay gui lai cho Claude."' ERR

echo "1/5 Kiem tra du an..."
SO=$(gcloud projects describe "$DU_AN" --format='value(projectNumber)')

echo "2/5 Bat cac dich vu can dung (co the mat 1-2 phut)..."
thu gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com cloudresourcemanager.googleapis.com firebasehosting.googleapis.com --project="$DU_AN"

echo "3/5 Tao tai khoan chi de dang trang..."
gcloud iam service-accounts describe "$SA" --project="$DU_AN" >/dev/null 2>&1 ||
  thu gcloud iam service-accounts create "$TEN" --display-name="GitHub dang trang" --project="$DU_AN"
for q in roles/firebasehosting.admin roles/serviceusage.serviceUsageConsumer roles/serviceusage.apiKeysViewer; do
  thu gcloud projects add-iam-policy-binding "$DU_AN" --member="serviceAccount:$SA" --role="$q" --condition=None
done

echo "4/5 Cho phep dung kho GitHub nay, nhanh main..."
gcloud iam workload-identity-pools describe "$TEN" --location=global --project="$DU_AN" >/dev/null 2>&1 ||
  thu gcloud iam workload-identity-pools create "$TEN" --location=global --display-name="GitHub dang trang" --project="$DU_AN"
gcloud iam workload-identity-pools providers describe github --workload-identity-pool="$TEN" --location=global --project="$DU_AN" >/dev/null 2>&1 ||
  thu gcloud iam workload-identity-pools providers create-oidc github --workload-identity-pool="$TEN" --location=global --project="$DU_AN" \
    --issuer-uri="https://token.actions.githubusercontent.com" \
    --attribute-mapping="google.subject=assertion.sub,attribute.repository_id=assertion.repository_id" \
    --attribute-condition="assertion.repository_id == '$KHO_ID' && assertion.ref == 'refs/heads/main'"
thu gcloud iam service-accounts add-iam-policy-binding "$SA" --project="$DU_AN" --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$SO/locations/global/workloadIdentityPools/$TEN/attribute.repository_id/$KHO_ID"

echo "5/5 Kiem tra dia chi $DU_AN.web.app..."
API="https://firebasehosting.googleapis.com/v1beta1/projects/$DU_AN/sites"
goi() { curl -s -o /dev/null -w '%{http_code}' -H "Authorization: Bearer $(gcloud auth print-access-token)" -H "x-goog-user-project: $DU_AN" "$@"; }
if [ "$(goi "$API/$DU_AN")" != 200 ]; then
  goi -X POST -H 'Content-Type: application/json' -d '{}' "$API?siteId=$DU_AN" >/dev/null || true
fi
if [ "$(goi "$API/$DU_AN")" = 200 ]; then
  echo; echo "XONG (ma so du an: $SO). Quay lai nhan Claude: da chay xong."
else
  echo; echo "GAN XONG: hay mo Firebase > Hosting va bam Get started, roi nhan lai cho Claude."
fi
