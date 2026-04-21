import { useState, useRef, useEffect } from 'react';
import { useBlocker } from 'react-router-dom';
import {
  Camera, Mail, Phone, MapPin,
  User, Briefcase, Calendar,
  Shield, Pencil, X, Check, AlertCircle, Loader2,
} from 'lucide-react';
import { useProfile, useUpdateProfile } from '../../hooks/useProfile';
import AvatarCropModal from '../../components/portal/AvatarCropModal';

// ─── InfoRow ─────────────────────────────────────────────────
function InfoRow({
  icon: Icon, label, value, readOnly = false,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  readOnly?: boolean;
}) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-gray-100 last:border-0">
      <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
        <Icon className="w-4 h-4 text-gray-500" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500 mb-0.5">{label}</p>
        <p className={`text-sm ${readOnly ? 'text-gray-400' : 'text-gray-900 font-medium'}`}>
          {value}
        </p>
      </div>
      {readOnly && (
        <span
          title="Contact HR to update this field."
          className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full self-center flex-shrink-0 cursor-help"
        >
          HR only
        </span>
      )}
    </div>
  );
}

// ─── SectionCard ─────────────────────────────────────────────
function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-5 py-3.5 border-b border-gray-100">
        <h2 className="text-sm font-semibold text-gray-700">{title}</h2>
      </div>
      <div className="px-5">{children}</div>
    </div>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────
function ProfileSkeleton() {
  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-pulse p-4 sm:p-6">
      <div className="h-7 w-32 bg-gray-200 rounded" />
      <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-5">
        <div className="w-20 h-20 rounded-full bg-gray-200 flex-shrink-0" />
        <div className="space-y-2 flex-1">
          <div className="h-5 w-40 bg-gray-200 rounded" />
          <div className="h-4 w-28 bg-gray-100 rounded" />
          <div className="h-4 w-20 bg-gray-100 rounded" />
        </div>
      </div>
      {[1, 2].map(i => (
        <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
          {[1, 2, 3].map(j => (
            <div key={j} className="h-10 bg-gray-100 rounded" />
          ))}
        </div>
      ))}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────
export default function ProfilePage() {
  const { data: emp, isLoading, isError, refetch } = useProfile();
  const updateProfile = useUpdateProfile();

  const [isEditing,   setIsEditing]   = useState(false);
  const [toast,       setToast]       = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [photoError,  setPhotoError]  = useState<string | null>(null);  // FIX: inline photo error
  const [isDragOver,  setIsDragOver]  = useState(false);                // FIX: drag-and-drop state
  const [editValues,  setEditValues]  = useState({
    phoneNumber:      '',
    emergencyContact: '',
    currentAddress:   '',
  });

  const fileInputRef        = useRef<HTMLInputElement>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);

  // FIX: Unsaved changes navigation blocker — PRD §2.2.1
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isEditing && currentLocation.pathname !== nextLocation.pathname
  );

  // Confirm dialog when blocker is triggered
  useEffect(() => {
    if (blocker.state === 'blocked') {
      const confirmed = window.confirm('You have unsaved changes. Leave anyway?');
      if (confirmed) {
        setIsEditing(false);
        blocker.proceed();
      } else {
        blocker.reset();
      }
    }
  }, [blocker]);

  // ── Handlers ────────────────────────────────────────────────
  const handleEditOpen = () => {
    if (!emp) return;
    setEditValues({
      phoneNumber:      emp.phoneNumber,
      emergencyContact: emp.emergencyContact,
      currentAddress:   emp.currentAddress,
    });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  // FIX: wrapped in try/catch — shows error toast on failure
  const handleSave = async () => {
    try {
      await updateProfile.mutateAsync(editValues);
      setIsEditing(false);
      setToast({ msg: 'Profile updated successfully!', type: 'success' });
    } catch {
      setToast({ msg: 'Failed to save profile. Please try again.', type: 'error' });
    } finally {
      setTimeout(() => setToast(null), 3500);
    }
  };

  // FIX: shared validation for both click and drag-and-drop
  const processFile = (file: File) => {
    setPhotoError(null);
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setPhotoError('Only JPG and PNG files are allowed.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setPhotoError('File size must be under 2MB.');
      return;
    }
    setCropSrc(URL.createObjectURL(file));
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processFile(file);
    e.target.value = '';
  };

  // FIX: drag-and-drop handlers — PRD §2.2.1
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };
  const handleDragLeave = () => setIsDragOver(false);
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleCropClose = () => {
    if (cropSrc) URL.revokeObjectURL(cropSrc);
    setCropSrc(null);
  };

  // FIX: removed local photoUrl state — trust the invalidated query after upload
  const handleUploadSuccess = (_newUrl: string) => {
    if (cropSrc) URL.revokeObjectURL(cropSrc);
    setCropSrc(null);
    setToast({ msg: 'Profile photo updated successfully!', type: 'success' });
    setTimeout(() => setToast(null), 3500);
    refetch(); // re-fetch so emp.profilePhotoUrl reflects the new photo
  };

  // ── Guards ───────────────────────────────────────────────────
  if (isLoading || (!emp && !isError)) return <ProfileSkeleton />;

  if (isError) {
    return (
      <div className="p-4 sm:p-6 max-w-2xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex flex-col items-center gap-3 text-center">
          <AlertCircle className="w-8 h-8 text-red-400" />
          <p className="text-sm font-medium text-red-700">Failed to load profile</p>
          <p className="text-xs text-red-500">Could not reach the server. Please try again.</p>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const initials      = emp.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const displayPhoto  = emp.profilePhotoUrl; // FIX: always trust server data

  return (
    <div className="p-4 sm:p-6 max-w-2xl mx-auto space-y-5">

      {/* Crop modal */}
      {cropSrc && (
        <AvatarCropModal
          imageSrc={cropSrc}
          onClose={handleCropClose}
          onUploadSuccess={handleUploadSuccess}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 border rounded-xl shadow-lg px-5 py-3 flex items-center gap-2 ${
          toast.type === 'success'
            ? 'bg-white border-green-200'
            : 'bg-white border-red-200'
        }`}>
          {toast.type === 'success'
            ? <Check       className="w-4 h-4 text-green-600" />
            : <AlertCircle className="w-4 h-4 text-red-500"   />
          }
          <span className="text-sm font-medium text-gray-800">{toast.msg}</span>
        </div>
      )}

      {/* Page heading */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">My Profile</h1>
        <p className="text-sm text-gray-500 mt-0.5">View and manage your personal information</p>
      </div>

      {/* Profile banner */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col sm:flex-row items-start sm:items-center gap-5">

        {/* FIX: Avatar with drag-and-drop — PRD §2.2.1 */}
        <div className="relative flex-shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png"
            className="hidden"
            onChange={handleFileSelect}
          />

          {/* Drag-and-drop zone around avatar */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`w-20 h-20 rounded-full overflow-hidden ring-2 transition-all ${
              isDragOver
                ? 'ring-blue-400 ring-offset-2 scale-105'
                : 'ring-transparent'
            }`}
            title="Drag & drop a photo, or click the camera button"
          >
            <div className="w-full h-full bg-blue-600 flex items-center justify-center text-white text-2xl font-bold">
              {displayPhoto
                ? <img src={displayPhoto} alt={emp.fullName} className="w-full h-full object-cover" />
                : initials
              }
            </div>
          </div>

          {/* Camera button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            title="Change profile photo (JPG/PNG, max 2MB)"
            className="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-700 shadow transition-colors"
          >
            <Camera className="w-3 h-3" />
          </button>
        </div>

        {/* FIX: inline photo error — replaces alert() */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-start gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">{emp.fullName}</h2>
              <p className="text-sm text-gray-500">{emp.designation}</p>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="text-xs bg-blue-50 text-blue-700 font-medium px-2 py-0.5 rounded-full border border-blue-100">
                  {emp.employeeId}
                </span>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                  {emp.department}
                </span>
              </div>
              {/* FIX: inline photo validation error */}
              {photoError && (
                <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 flex-shrink-0" /> {photoError}
                </p>
              )}
              <p className="text-[10px] text-gray-400 mt-1">
                Drag & drop a photo onto the avatar, or click the camera icon
              </p>
            </div>

            {/* Edit / Save / Cancel */}
            <div className="ml-auto flex gap-2 flex-shrink-0">
              {isEditing ? (
                <>
                  <button
                    onClick={handleCancel}
                    className="flex items-center gap-1.5 px-3 py-2 border border-gray-200 text-gray-600 text-sm rounded-lg hover:bg-gray-50"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={updateProfile.isPending}
                    className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-70"
                  >
                    {updateProfile.isPending
                      ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving…</>
                      : <><Check   className="w-3.5 h-3.5" /> Save</>
                    }
                  </button>
                </>
              ) : (
                <button
                  onClick={handleEditOpen}
                  className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit Profile
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Work Information — read only */}
      <SectionCard title="Work Information">
        <InfoRow icon={Briefcase} label="Department"    value={emp.department}  readOnly />
        <InfoRow icon={Shield}    label="Designation"   value={emp.designation} readOnly />
        <InfoRow icon={Shield}    label="Salary Band"   value={emp.salaryBand}  readOnly />
        <InfoRow icon={User}      label="Manager"       value={emp.managerName} readOnly />
        <InfoRow
          icon={Calendar}
          label="Date of Joining"
          value={new Date(emp.dateOfJoining).toLocaleDateString('en-IN', {
            day: 'numeric', month: 'long', year: 'numeric',
          })}
          readOnly
        />
      </SectionCard>

      {/* Contact Information — editable fields */}
      <SectionCard title="Contact Information">
        <InfoRow icon={Mail} label="Work Email" value={emp.workEmail} readOnly />

        {/* Phone */}
        <div className="flex items-start gap-3 py-3 border-b border-gray-100">
          <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
            <Phone className="w-4 h-4 text-gray-500" />
          </div>
          <div className="flex-1">
            <p className="text-xs text-gray-500 mb-0.5">Phone Number</p>
            {isEditing ? (
              <input
                value={editValues.phoneNumber}
                onChange={e => setEditValues(v => ({ ...v, phoneNumber: e.target.value }))}
                className="w-full border border-blue-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            ) : (
              <p className="text-sm font-medium text-gray-900">{emp.phoneNumber}</p>
            )}
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="flex items-start gap-3 py-3 border-b border-gray-100">
          <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
            <Phone className="w-4 h-4 text-gray-500" />
          </div>
          <div className="flex-1">
            <p className="text-xs text-gray-500 mb-0.5">Emergency Contact</p>
            {isEditing ? (
              <input
                value={editValues.emergencyContact}
                onChange={e => setEditValues(v => ({ ...v, emergencyContact: e.target.value }))}
                className="w-full border border-blue-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            ) : (
              <p className="text-sm font-medium text-gray-900">{emp.emergencyContact}</p>
            )}
          </div>
        </div>

        {/* Address */}
        <div className="flex items-start gap-3 py-3">
          <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
            <MapPin className="w-4 h-4 text-gray-500" />
          </div>
          <div className="flex-1">
            <p className="text-xs text-gray-500 mb-0.5">Current Address</p>
            {isEditing ? (
              <textarea
                value={editValues.currentAddress}
                onChange={e => setEditValues(v => ({ ...v, currentAddress: e.target.value }))}
                rows={2}
                className="w-full border border-blue-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none"
              />
            ) : (
              <p className="text-sm font-medium text-gray-900">{emp.currentAddress}</p>
            )}
          </div>
        </div>
      </SectionCard>
    </div>
  );
}