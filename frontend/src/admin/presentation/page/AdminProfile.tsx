import { Alert, Avatar, Box, Button, IconButton, Stack, TextField, Tooltip, Typography } from "@mui/material";
import ArticleIcon from "@mui/icons-material/Article";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import RouteIcon from "@mui/icons-material/Route";

export type AdminProfileProps = {
  values: {
    thumbnail: string;
    summary: string;
    place: string;
  };
  // true の時だけ入力欄と保存・削除などの操作を表示する
  isEditing: boolean;
  isSaving?: boolean;
  isUploading?: boolean;
  // 保存結果の通知。undefined = 非表示
  notice?: { type: "success" | "error"; message: string };
  onEditClick?: () => void;
  onCancelClick?: () => void;
  onThumbnailSelect?: (file: File) => void;
  onThumbnailClear?: () => void;
  onPlaceChange?: (value: string) => void;
  onSummaryChange?: (value: string) => void;
  onSave?: () => void;
  onBlogsClick?: () => void;
  onTrajectoryClick?: () => void;
};

const ReadonlyField = (props: { label: string; value: string }) => (
  <Box>
    <Typography sx={{ fontSize: 13, color: "text.secondary", mb: 0.5 }}>{props.label}</Typography>
    <Typography sx={{ whiteSpace: "pre-wrap", color: props.value ? "text.primary" : "text.disabled" }}>
      {props.value || "未設定"}
    </Typography>
  </Box>
);

const AdminProfile = (props: AdminProfileProps) => {
  const {
    values,
    isEditing,
    isSaving,
    isUploading,
    notice,
    onEditClick,
    onCancelClick,
    onThumbnailSelect,
    onThumbnailClear,
    onPlaceChange,
    onSummaryChange,
    onSave,
    onBlogsClick,
    onTrajectoryClick,
  } = props;

  return (
    <Box sx={{ p: 4, maxWidth: 720, mx: "auto" }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2, mb: 4 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="h5" fontWeight={600}>
            プロフィール
          </Typography>
          {!isEditing && (
            <Tooltip title="編集">
              <IconButton aria-label="プロフィールを編集" onClick={onEditClick}>
                <EditOutlinedIcon />
              </IconButton>
            </Tooltip>
          )}
        </Stack>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" startIcon={<ArticleIcon />} onClick={onBlogsClick}>
            ブログ管理へ
          </Button>
          <Button variant="outlined" startIcon={<RouteIcon />} onClick={onTrajectoryClick}>
            Trajectory管理へ
          </Button>
        </Stack>
      </Box>

      <Stack spacing={3}>
        <Stack direction="row" spacing={2} alignItems="center">
          <Avatar src={values.thumbnail || undefined} sx={{ width: 112, height: 112 }} />
          {isEditing && (
            <Stack direction="row" spacing={1}>
              <Button component="label" variant="outlined" disabled={isUploading || isSaving}>
                {isUploading ? "アップロード中..." : "画像を選択"}
                <input
                  hidden
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onThumbnailSelect?.(file);
                    // 同じファイルを再選択しても change が発火するようにリセットする
                    e.target.value = "";
                  }}
                />
              </Button>
              <Button color="inherit" disabled={!values.thumbnail || isUploading || isSaving} onClick={onThumbnailClear}>
                削除
              </Button>
            </Stack>
          )}
        </Stack>

        {isEditing ? (
          <>
            <TextField
              label="所属・拠点"
              value={values.place}
              onChange={(e) => onPlaceChange?.(e.target.value)}
              slotProps={{ htmlInput: { maxLength: 100 } }}
            />
            <TextField
              label="自己紹介・経歴"
              value={values.summary}
              onChange={(e) => onSummaryChange?.(e.target.value)}
              multiline
              minRows={8}
              slotProps={{ htmlInput: { maxLength: 10000 } }}
            />
          </>
        ) : (
          <>
            <ReadonlyField label="所属・拠点" value={values.place} />
            <ReadonlyField label="自己紹介・経歴" value={values.summary} />
          </>
        )}

        {notice && <Alert severity={notice.type}>{notice.message}</Alert>}

        {isEditing && (
          <Stack direction="row" spacing={1}>
            <Button variant="contained" onClick={onSave} disabled={isSaving || isUploading}>
              {isSaving ? "保存中..." : "保存"}
            </Button>
            <Button color="inherit" onClick={onCancelClick} disabled={isSaving}>
              キャンセル
            </Button>
          </Stack>
        )}
      </Stack>
    </Box>
  );
};

export default AdminProfile;
